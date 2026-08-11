/**
 * Interview Agent (Simulator)
 * Conducts live mock interviews (technical + behavioral) and a
 * salary-negotiation drill. Uses the LLM when configured, otherwise
 * falls back to a curated question bank + heuristic feedback engine.
 */

import type { Context } from 'hono'
import { chat, completeJSON, llmEnabled, providerLabel } from '../lib/llm'
import { extractAll } from './shared'
import { ROLES, type RoleDef } from '../data/knowledge'

interface InterviewRequest {
  mode?: 'interview' | 'salary'
  role?: string
  level?: 'entry' | 'mid' | 'senior' | string
  type?: 'technical' | 'behavioral'
  answer?: string
  round?: number
  question?: string
  resume?: string
  history?: string[]
}

interface QuestionDef {
  q: string
  type: 'technical' | 'behavioral'
}

const QUESTION_BANK: Record<string, QuestionDef[]> = {
  technical: [
    { q: 'Describe the architecture of a web app you built, and one trade-off you made in it.', type: 'technical' },
    { q: 'What happens when you type a URL into a browser and press Enter?', type: 'technical' },
    { q: 'How would you design a rate limiter for a public API?', type: 'technical' },
    { q: 'Explain the difference between processes and threads, with a real example.', type: 'technical' },
    { q: 'How do you debug a performance issue that only happens in production?', type: 'technical' },
    { q: 'Walk me through how you would design a URL shortener end-to-end.', type: 'technical' },
    { q: 'What is the difference between REST and GraphQL, and when would you choose each?', type: 'technical' },
    { q: 'How would you make a slow database query 10x faster?', type: 'technical' },
    { q: 'Explain caching, and where you would add a cache layer in a system.', type: 'technical' },
  ],
  frontend: [
    { q: 'How does the browser render a page, and how can you reduce layout thrashing?', type: 'technical' },
    { q: 'Explain React reconciliation and why keys matter in lists.', type: 'technical' },
    { q: 'How would you optimize a React app that re-renders too often?', type: 'technical' },
    { q: 'Design a client-side infinite scroll with cancellation on unmount.', type: 'technical' },
  ],
  backend: [
    { q: 'Design a multi-tenant REST API with authentication, rate limiting and audit logs.', type: 'technical' },
    { q: 'How do you handle database migrations in a live system without downtime?', type: 'technical' },
    { q: 'Explain idempotency and how you would make a payment API idempotent.', type: 'technical' },
    { q: 'What is the difference between synchronous and asynchronous processing, with examples?', type: 'technical' },
  ],
  data: [
    { q: 'Walk me through how you would build a churn-prediction model from raw logs.', type: 'technical' },
    { q: 'What is selection bias and how can it ruin a model?', type: 'technical' },
    { q: 'Design an A/B test: how would you measure and validate the result?', type: 'technical' },
    { q: 'Explain precision vs recall and when each matters more.', type: 'technical' },
  ],
  devops: [
    { q: 'Explain how you would deploy a zero-downtime release of a web service.', type: 'technical' },
    { q: 'Your app is slow in production. Walk me through your diagnosis playbook.', type: 'technical' },
    { q: 'How do Docker and Kubernetes fit together, and where does each stop?', type: 'technical' },
    { q: 'How would you handle secrets and configuration across environments?', type: 'technical' },
  ],
  qa: [
    { q: 'Design a test strategy for a checkout flow with multiple payment providers.', type: 'technical' },
    { q: 'What is the difference between unit, integration and E2E tests — and what coverage is enough?', type: 'technical' },
  ],
  management: [
    { q: 'You have two weeks to ship a feature that needs four. How do you decide what to cut?', type: 'technical' },
    { q: 'How do you measure the success of a feature you shipped?', type: 'technical' },
  ],
  security: [
    { q: 'How would you secure a user-authentication API from the most common attacks?', type: 'technical' },
    { q: 'Explain how you would respond to a reported data breach.', type: 'technical' },
  ],
  mobile: [
    { q: 'How do you handle app state and offline-first sync in a mobile app?', type: 'technical' },
    { q: 'Explain memory leaks on mobile and how you would prevent them.', type: 'technical' },
  ],
  behavioral: [
    { q: 'Tell me about a time you had to learn a new technology fast to ship something.', type: 'behavioral' },
    { q: 'Describe a conflict with a teammate and how you resolved it.', type: 'behavioral' },
    { q: 'Tell me about a project that failed — what went wrong and what did you learn?', type: 'behavioral' },
    { q: 'How do you handle a deadline you cannot meet?', type: 'behavioral' },
    { q: 'Describe a time you went beyond your job description to help the team.', type: 'behavioral' },
  ],
}

const MAX_ROUNDS = 5

function roleCategory(role: string): string {
  const def = ROLES.find((r) => r.title === role)
  return def?.category ?? 'technical'
}

function pickBank(category: string, type: string): QuestionDef[] {
  const pool = (QUESTION_BANK[category] ?? []).concat(type === 'behavioral' ? QUESTION_BANK.behavioral : QUESTION_BANK.technical)
  return pool.length ? pool : QUESTION_BANK.technical
}

function fallbackFeedback(answer: string, question: string): { score: number; tips: string[] } {
  const lower = answer.toLowerCase()
  const length = answer.trim().split(/\s+/).filter(Boolean).length
  const hasStructure = /(first|second|then|finally|because|so|therefore)/.test(lower)
  const hasExamples = /(built|led|created|designed|implemented|worked|team|project|i built|i led)/.test(lower)
  const hasMetrics = /\d+/.test(answer)
  const hasFiller = /(um+|uh+|like|you know)/.test(lower)

  let score = 30
  const tips: string[] = []
  if (length >= 80) score += 25
  else if (length >= 40) score += 15
  else tips.push('Answer was short — aim for 60-120 seconds with a concrete story.')
  if (hasStructure) score += 20
  else tips.push('Use a structure: "Situation → Task → Action → Result" or "Point → Example → Takeaway".')
  if (hasExamples) score += 15
  else tips.push('Ground your answer in a real project or experience, not theory.')
  if (hasMetrics) score += 10
  else tips.push('Quantify impact: "cut load time 40%", "served 50k users".')
  if (hasFiller) score -= 10
  score = Math.max(5, Math.min(100, score))
  return { score, tips: tips.slice(0, 4) }
}

export function handleInterviewRequest(c: Context) {
  try {
    console.log('✓ INTERVIEW AGENT executing')
    return ((c.req.json() as unknown) as Promise<InterviewRequest>).then(async (body) => {
      const mode = body.mode === 'salary' ? 'salary' : 'interview'
      const role = body.role?.trim() || 'Full Stack Developer'
      const level = body.level?.trim() || 'mid'
      const type = body.type === 'behavioral' ? 'behavioral' : 'technical'
      const round = Math.max(1, body.round ?? 1)
      const answer = body.answer?.trim()
      const resumeSkills = body.resume?.trim()
        ? extractAll(body.resume).skills.map((s) => s.name)
        : []
      const roleDef = ROLES.find((r) => r.title === role) ?? null

      // ── Salary negotiation drill ──────────────────────────────
      if (mode === 'salary') {
        if (!answer) {
          const question = 'First, let us set the table. What role are you targeting, and what is the salary band you are aiming for — or the offer/current CTC you are negotiating against?'
          return c.json({ agent: 'interview-agent', mode, round, question, questionType: 'behavioral', done: false, engine: providerLabel() ?? 'rules' })
        }
        if (llmEnabled()) {
          const system = 'You are a sharp salary negotiator and career coach. Give practical, India-market-aware advice.'
          const user = `Role: ${role} (${level})\nUser's situation: ${answer}\nGive a JSON response: {"strategy":"3-5 sentence negotiation plan","anchorAdvice":"what number to state and how","walkAwayPoint":"a concrete lower bound","counterLines":["2-3 exact phrases to say"]}`
          const llm = await completeJSON<{ strategy: string; anchorAdvice: string; walkAwayPoint: string; counterLines: string[] }>(
            system,
            user,
            '{"strategy":"string","anchorAdvice":"string","walkAwayPoint":"string","counterLines":["string"]}',
          )
          if (llm) {
            return c.json({
              agent: 'interview-agent',
              mode,
              round,
              done: true,
              question: '',
              questionType: 'behavioral',
              feedback: llm.strategy,
              score: 88,
              tips: [llm.anchorAdvice, `Walk-away point: ${llm.walkAwayPoint}`],
              counterLines: llm.counterLines,
              engine: providerLabel(),
            })
          }
        }
        const band = roleDef ? `${roleDef.salaryRange.entry} (entry) · ${roleDef.salaryRange.mid} (mid) · ${roleDef.salaryRange.senior} (senior)` : 'your market band'
        return c.json({
          agent: 'interview-agent',
          mode,
          round,
          done: true,
          question: '',
          questionType: 'behavioral',
          feedback: `For ${role}, the typical India range is: ${band}.`,
          score: 85,
          tips: [
            'Never state a range that includes your floor — anchor 10-20% above the midpoint.',
            'Let the recruiter name the first number; if pressed, reply "I would expect market range for a {level} {role}."',
            'Justify your ask with 3 concrete achievements, each with a number.',
          ],
          counterLines: [
            'Based on my experience and market data, I am targeting around {X} LPA.',
            'That is below the market band for this level — can we look at {X}?',
            'If the base is fixed, is there room on bonus or equity?',
          ],
          engine: providerLabel() ?? 'rules',
        })
      }

      // ── Mock interview ────────────────────────────────────────
      if (!answer) {
        const category = roleCategory(role)
        const pool = pickBank(category, type)
        const questionDef = pool[(round - 1) % pool.length]
        if (llmEnabled()) {
          const user = `Role: ${role} (${level}). Round ${round}. Generate ONE focused interview question (${type}) and one preparation tip. Return JSON: {"question":"...","tip":"..."}`
          const llm = await completeJSON<{ question: string; tip: string }>(
            'You are a demanding but fair interviewer for this role. Ask exactly one concise, realistic question.',
            user,
            '{"question":"string","tip":"string"}',
          )
          if (llm) {
            return c.json({
              agent: 'interview-agent',
              mode,
              round,
              question: llm.question,
              questionType: type,
              done: false,
              tips: [llm.tip],
              engine: providerLabel(),
            })
          }
        }
        return c.json({
          agent: 'interview-agent',
          mode,
          round,
          question: questionDef.q,
          questionType: questionDef.type,
          done: false,
          tips: ['Answer in under 2 minutes.', 'Use a concrete example from a project.', 'End with the impact or what you learned.'],
          engine: providerLabel() ?? 'rules',
        })
      }

      // ── Evaluate an answer, then continue ─────────────────────
      const nextRound = round + 1
      const isLast = nextRound > MAX_ROUNDS

      if (llmEnabled()) {
        const system = 'You are a rigorous interviewer. Assess the candidate answer, give a score and constructive feedback, then pose the next question (or wrap up).'
        const user = `Role: ${role} (${level}) | Type: ${type} | Round: ${round}/${MAX_ROUNDS}\nQuestion asked: "${body.question ?? ''}"\nCandidate answer: "${answer}"\nCandidate skills: ${resumeSkills.join(', ') || 'unknown'}\nReturn JSON: {"score":0-100,"feedback":"3-5 sentences of honest, specific feedback","tips":["2-3 improvement tips"],"nextQuestion":"next question or empty string if this was the final round"}`
        const llm = await completeJSON<{ score: number; feedback: string; tips: string[]; nextQuestion: string }>(
          system,
          user,
          '{"score":0,"feedback":"string","tips":["string"],"nextQuestion":"string"}',
        )
        if (llm) {
          return c.json({
            agent: 'interview-agent',
            mode,
            round,
            done: isLast,
            question: isLast ? '' : (llm.nextQuestion || `Let us try another one. What would you do differently on your last project knowing what you know now?`),
            questionType: type,
            feedback: llm.feedback,
            score: Math.max(0, Math.min(100, llm.score)),
            tips: llm.tips,
            engine: providerLabel(),
            ...(isLast
              ? { verdict: { label: 'Interview complete — review your scores and keep practicing.', tone: 'success' as const } }
              : {}),
          })
        }
      }

      const fb = fallbackFeedback(answer, body.question ?? '')
      const category = roleCategory(role)
      const pool = pickBank(category, type)
      const nextQ = pool[nextRound % pool.length]
      return c.json({
        agent: 'interview-agent',
        mode,
        round,
        done: isLast,
        question: isLast ? '' : nextQ.q,
        questionType: isLast ? type : nextQ.type,
        feedback: isLast
          ? `Good session — you answered ${round} questions. Review the tips below and run another round tomorrow.`
          : `Solid attempt. Score: ${fb.score}/100. Keep practicing.`,
        score: fb.score,
        tips: fb.tips,
        engine: providerLabel() ?? 'rules',
        ...(isLast ? { verdict: { label: 'Interview complete — review your scores and keep practicing.', tone: 'success' as const } } : {}),
      })
    })
  } catch (error) {
    console.error('InterviewAgent error:', error)
    return c.json({ error: 'Interview simulation failed' }, 500)
  }
}
