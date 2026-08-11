/**
 * ResumeAnalyzer Agent
 * Parses a raw resume and produces an ATS-style scorecard with
 * extracted skills, experience, education and concrete improvement tips.
 */

import type { Context } from 'hono'
import { extractAll } from './shared'
import { completeJSON, providerLabel } from '../lib/llm'
import { CATEGORY_ICONS } from '../data/knowledge'

interface ResumeRequest {
  resume: string
}

function buildSuggestions(input: {
  hasWorkExperience: boolean
  hasEducation: boolean
  hasProjects: boolean
  hasObjective: boolean
  skillsFound: number
  actionVerbs: number
  metrics: number
  wordCount: number
  yearsExperience: number
  sections: string[]
}): string[] {
  const tips: string[] = []

  if (!input.hasWorkExperience)
    tips.push('No "Experience" section detected — recruiters scan this first. Add work history with bullet points.')
  if (!input.hasEducation)
    tips.push('No "Education" section found. Add your degree, institution and graduation year.')
  if (!input.hasProjects)
    tips.push('No "Projects" section detected. Add 2-3 projects with a problem → solution → result structure.')
  if (!input.hasObjective)
    tips.push('Consider a 2-line professional summary at the top to frame your profile for recruiters.')
  if (input.actionVerbs < 3)
    tips.push(`Only ${input.actionVerbs} strong action verbs found. Start bullets with verbs like "Led", "Built", "Optimized".`)
  if (input.metrics === 0)
    tips.push('No quantified impact found (e.g. "reduced load by 40%"). Numbers make achievements 2-3x more credible.')
  if (input.skillsFound < 5)
    tips.push(`Only ${input.skillsFound} skills detected. List technologies explicitly — ATS bots match exact keywords.`)
  if (input.wordCount < 300)
    tips.push('Resume looks thin — aim for 400-700 words with rich, specific detail.')
  if (input.wordCount > 1200)
    tips.push('Resume is long — tighten to ~1-2 pages and cut low-signal filler.')
  if (input.yearsExperience === 0)
    tips.push('No years of experience mentioned. Add "X+ years of experience" in the summary or experience section.')
  if (!input.sections.includes('certifications'))
    tips.push('Add a Certifications section — even 1-2 (AWS, Google, Coursera) boost ATS keyword matches.')

  if (tips.length === 0) tips.push('Strong structure overall — focus on increasing skill keyword coverage and quantifying outcomes.')
  return tips.slice(0, 6)
}

export function handleResumeAnalyzeRequest(c: Context) {
  try {
    console.log('✓ RESUME ANALYZER AGENT executing')
    const body = (c.req.json() as unknown) as Promise<ResumeRequest>
    return body.then(async ({ resume }) => {
      if (!resume || !resume.trim()) {
        return c.json({ error: 'Missing resume text' }, 400)
      }

      const result = extractAll(resume)

      const atsScore = Math.min(
        100,
        Math.round(
          Math.min(35, result.skills.length * 5) +
            Math.min(20, result.actionVerbs * 3) +
            Math.min(15, result.metrics * 5) +
            (result.hasWorkExperience ? 10 : 0) +
            (result.hasEducation ? 8 : 0) +
            (result.hasProjects ? 7 : 0) +
            (result.hasObjective ? 5 : 0),
        ),
      )

      const suggestions = buildSuggestions({
        hasWorkExperience: result.hasWorkExperience,
        hasEducation: result.hasEducation,
        hasProjects: result.hasProjects,
        hasObjective: result.hasObjective,
        skillsFound: result.skills.length,
        actionVerbs: result.actionVerbs,
        metrics: result.metrics,
        wordCount: result.wordCount,
        yearsExperience: result.yearsExperience,
        sections: result.sections,
      })

      const skillsByCategoryLabels: Record<string, number> = {}
      for (const s of result.skills) {
        skillsByCategoryLabels[s.category] = (skillsByCategoryLabels[s.category] || 0) + 1
      }

      const llm = await completeJSON<{
        summary: string
        strengths: string[]
        improvements: string[]
        candidateTitle: string
      }>(
        'You are a senior technical recruiter and ATS expert reviewing a resume.',
        `Resume:\n${resume}\n\nDetected skills: ${result.skills.map((s) => s.name).join(', ')}\nDetected roles: ${result.roles.map((r) => r.title).join(', ')}\nExperience: ${result.yearsExperience} years\nReturn a professional review.`,
        '{"summary":"2-3 sentence overall assessment","strengths":["2-3 strengths"],"improvements":["2-3 concrete improvements"],"candidateTitle":"best-fit job title"}',
      )

      return c.json({
        agent: 'resume-analyzer',
        scorecard: {
          atsScore,
          skillsFound: result.skills.length,
          actionVerbs: result.actionVerbs,
          quantifiedMetrics: result.metrics,
          wordCount: result.wordCount,
          yearsExperience: result.yearsExperience,
        },
        extracted: {
          skills: result.skills.map((s) => ({ ...s, icon: CATEGORY_ICONS[s.category] })),
          skillsByCategory: skillsByCategoryLabels,
          roles: result.roles,
          education: result.education,
          contact: result.contact,
          sections: result.sections,
        },
        suggestions,
        llm: llm ? { ...llm, engine: providerLabel() } : null,
      })
    })
  } catch (error) {
    console.error('ResumeAnalyzer error:', error)
    return c.json({ error: 'Resume analysis failed' }, 500)
  }
}
