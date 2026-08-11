/**
 * Copilot Agent (Coach)
 * "Ask Copilot what to learn" — answers career questions by combining
 * the user's JD context, resume context and a curated advice engine.
 */

import type { Context } from 'hono'
import { extractAll, skillOverlap } from './shared'
import { chat, providerLabel } from '../lib/llm'
import { buildLearningPlan, ROLES, JOB_MARKET } from '../data/knowledge'

interface CopilotRequest {
  question: string
  jd?: string
  resume?: string
}

interface AdviceTopic {
  keywords: string[]
  title: string
  build: (ctx: CopilotContext) => string[]
}

interface CopilotContext {
  question: string
  jd: ReturnType<typeof extractAll> | null
  resume: ReturnType<typeof extractAll> | null
  jdSkills: string[]
  resumeSkills: string[]
  missing: string[]
}

const ADVICE_TOPICS: AdviceTopic[] = [
  {
    keywords: ['learn', 'skill', 'upgrade', 'improve', 'study', 'upskill', 'what should i learn'],
    title: 'What to learn next',
    build: (ctx) => {
      const target = ctx.missing.length
        ? ctx.missing.slice(0, 5)
        : ctx.resumeSkills.length
          ? ['System Design', 'Cloud', 'System Design & Cloud']
          : ['Data Structures', 'JavaScript', 'Python']
      const plan = buildLearningPlan(target)
      return [
        `Focus on these ${target.length} high-impact skills to reach an 80%+ match:`,
        ...plan.map((p) => `• ${p.skill} (${p.priority}) — ${p.timeEstimate}: ${p.courses[0]}`),
        `Practice daily: ${plan[0]?.practice[0] ?? 'build something real'}`,
      ]
    },
  },
  {
    keywords: ['match', 'fit', 'score', 'compatible', 'close', 'eligible', 'qualified'],
    title: 'JD match assessment',
    build: (ctx) => {
      if (!ctx.jd) return ['Paste a job description and your resume, then ask again for a precise match score.']
      const coverage = ctx.jdSkills.length ? Math.round((ctx.resumeSkills.filter((s) => ctx.jdSkills.includes(s)).length / ctx.jdSkills.length) * 100) : 0
      return [
        `You cover roughly ${coverage}% of the required skills for this role.`,
        coverage >= 80
          ? 'Strong fit — apply now and lead with the matching keywords in your headline.'
          : `Bridging skills you should add first: ${ctx.missing.slice(0, 4).join(', ') || 'none detected'}.`,
        'Tip: mirror the exact wording of the JD in your resume — ATS scores reward keyword overlap.',
      ]
    },
  },
  {
    keywords: ['salary', 'pay', 'compensation', 'ctc', 'package', 'earn', 'negotiate'],
    title: 'Salary guidance',
    build: (ctx) => {
      const role = ctx.jd?.roles[0] ?? ctx.resume?.roles[0]
      const roleDef = role ? ROLES.find((r) => r.title === role.title) : null
      if (!roleDef) return ['Share a role or paste a JD and I can give salary bands.', 'General rule: negotiate 10-20% above the midpoint of the band for your level.']
      return [
        `For ${roleDef.title}, typical India ranges:`,
        `• Entry: ${roleDef.salaryRange.entry}  • Mid: ${roleDef.salaryRange.mid}  • Senior: ${roleDef.salaryRange.senior}`,
        'Always counter with a number 10-20% above your floor. Never quote a range that includes your floor.',
      ]
    },
  },
  {
    keywords: ['interview', 'prepare', 'crack', 'round', 'coding', 'hr'],
    title: 'Interview preparation plan',
    build: () => [
      'Prepare in 4 tracks:',
      '• DSA: 2 problems/day on NeetCode, revisit weak patterns weekly.',
      '• Projects: rehearse a 2-min walkthrough + a deep-dive on one architecture decision.',
      '• System Design: draw 1 design diagram daily (rate limiter → URL shortener → chat app).',
      '• Behavioral: script 8 STAR stories covering leadership, conflict and failure.',
    ],
  },
  {
    keywords: ['job', 'role', 'career', 'path', 'switch', 'transition', 'next role'],
    title: 'Career path guidance',
    build: (ctx) => {
      const skills = ctx.resumeSkills.length ? ctx.resumeSkills : ['JavaScript', 'SQL']
      const best = ROLES.map((r) => ({
        r,
        overlap: r.coreSkills.filter((s) => skills.includes(s)).length / r.coreSkills.length,
        missing: r.coreSkills.filter((s) => !skills.includes(s)),
      })).sort((a, b) => b.overlap - a.overlap)[0]
      if (!best) return ['Tell me your current skills and I will map the best career paths.']
      return [
        `Your strongest adjacent move is ${best.r.title} (${Math.round(best.overlap * 100)}% skill overlap).`,
        `Salary band: ${best.r.salaryRange.mid} for mid-level. Demand: ${best.r.demand.replace('-', ' ')}.`,
        `Next: add ${best.missing.slice(0, 3).join(', ') || best.r.niceToHave.slice(0, 3).join(', ')} and build a portfolio project that touches each.`,
      ]
    },
  },
  {
    keywords: ['resume', 'cv', 'ats', 'format', 'write', 'improve my resume'],
    title: 'Resume tips',
    build: (ctx) => {
      if (!ctx.resume) return ['Paste your resume text and I will give a targeted ATS review.']
      const r = ctx.resume
      return [
        `Detected ${r.skills.length} skills, ${r.actionVerbs} action verbs, ${r.metrics} quantified metrics.`,
        r.metrics < 3 ? 'Every bullet should carry a number: "cut load time 40%", "served 50k users".' : 'Great — you are quantifying impact. Keep it up.',
        `Reorder sections to: Summary → Skills → Experience → Projects → Education for maximum ATS readability.`,
      ]
    },
  },
  {
    keywords: ['roadmap', 'plan', 'timeline', 'beginner', 'start', 'learn to code', 'fresher'],
    title: 'Starter roadmap',
    build: () => [
      'Phase 1 (weeks 1-8): JavaScript/HTML/CSS + Git. Build 3 small projects.',
      'Phase 2 (weeks 9-16): Pick a specialty — React (frontend), Node/Express (backend), Python+Pandas (data).',
      'Phase 3 (weeks 17-24): Ship a full portfolio project, deploy it, add tests.',
      'Phase 4 (weeks 25-32): 2 DSA problems/day + mock interviews. Start applying at 60%+ match.',
    ],
  },
]

export function handleCopilotRequest(c: Context) {
  try {
    console.log('✓ COPILOT AGENT executing')
    return ((c.req.json() as unknown) as Promise<CopilotRequest>).then(async ({ question, jd, resume }) => {
      if (!question || !question.trim()) return c.json({ error: 'Ask a question first' }, 400)

      const qLower = question.toLowerCase()
      const jdInfo = jd ? extractAll(jd) : null
      const resumeInfo = resume ? extractAll(resume) : null
      const jdSkills = jdInfo?.skills.map((s) => s.name) ?? []
      const resumeSkills = resumeInfo?.skills.map((s) => s.name) ?? []
      const missing = jdSkills.length ? jdSkills.filter((s) => !resumeSkills.includes(s)) : []

      const ctx: CopilotContext = {
        question: qLower,
        jd: jdInfo,
        resume: resumeInfo,
        jdSkills,
        resumeSkills,
        missing,
      }

      const topic =
        ADVICE_TOPICS.find((t) => t.keywords.some((k) => qLower.includes(k))) ??
        ADVICE_TOPICS[0]

      const llmAnswer = await chat([
        {
          role: 'system',
          content:
            'You are Copilot, a warm, direct career coach for Indian tech professionals. Answer concisely in 4-8 short lines, no fluff. Use the candidate context below when relevant.',
        },
        {
          role: 'user',
          content: `Question: ${question}\n\nCandidate resume skills: ${resumeSkills.join(', ') || 'not provided'}\nCandidate experience: ${resumeInfo?.yearsExperience ?? 'unknown'} years\nJob description skills: ${jdSkills.join(', ') || 'not provided'}\nMissing skills: ${missing.join(', ') || 'none'}`,
        },
      ], { temperature: 0.5, maxTokens: 600, timeoutMs: 20000 })

      const answer = llmAnswer
        ? llmAnswer.text.split('\n').filter((l) => l.trim().length)
        : topic.build(ctx)

      return c.json({
        agent: 'copilot-agent',
        topic: topic.title,
        answer,
        confidence: jd ? 0.92 : resume ? 0.82 : 0.7,
        engine: providerLabel() ?? 'rules',
        quickFollowUps: [
          'What should I learn to reach 80% match?',
          'How do I prepare for the interview?',
          'What salary should I negotiate?',
          'Which role fits my resume best?',
        ],
      })
    })
  } catch (error) {
    console.error('Copilot error:', error)
    return c.json({ error: 'Copilot failed to respond' }, 500)
  }
}
