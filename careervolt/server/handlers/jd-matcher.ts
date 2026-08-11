/**
 * JD Matcher Agent
 * Compares a job description against a candidate resume and reports
 * a match score, skill gaps, and an exact learning plan to reach 80%+.
 */

import type { Context } from 'hono'
import { extractAll, computeMatchScore, skillOverlap } from './shared'
import { completeJSON, providerLabel } from '../lib/llm'
import { buildLearningPlan, ROLES } from '../data/knowledge'

interface JdMatchRequest {
  jd: string
  resume: string
}

function requiredYearsFromJd(jd: string): number {
  const match = jd.toLowerCase().match(/(\d+)\s*\+?\s*(?:years?|yrs?)/)
  return match ? parseInt(match[1], 10) : 0
}

export function handleJdMatchRequest(c: Context) {
  try {
    console.log('✓ JD MATCHER AGENT executing')
    return ((c.req.json() as unknown) as Promise<JdMatchRequest>).then(async ({ jd, resume }) => {
      if (!jd || !jd.trim()) return c.json({ error: 'Missing job description' }, 400)
      if (!resume || !resume.trim()) return c.json({ error: 'Missing resume text' }, 400)

      const jdInfo = extractAll(jd)
      const resumeInfo = extractAll(resume)

      const jdSkills = jdInfo.skills.map((s) => s.name)
      const resumeSkills = resumeInfo.skills.map((s) => s.name)

      const requiredYears = requiredYearsFromJd(jd)
      const resumeYears = resumeInfo.yearsExperience

      const { score, matchedSkills, missingSkills, skillCoverage, yearsGap } = computeMatchScore(
        resumeSkills,
        jdSkills,
        resumeYears,
        requiredYears,
      )

      const learningPlan = buildLearningPlan(missingSkills.slice(0, 8))
      const targetRole = jdInfo.roles[0] ?? resumeInfo.roles[0] ?? null
      const targetRoleDef = targetRole ? ROLES.find((r) => r.title === targetRole.title) : null
      const niceToHaveSkills = targetRoleDef
        ? jdSkills.filter((s) => !targetRoleDef.coreSkills.includes(s))
        : []

      const verdict =
        score >= 80
          ? { label: 'Strong match — apply now', tone: 'success' }
          : score >= 60
            ? { label: 'Good fit — close a few gaps first', tone: 'warning' }
            : { label: 'Partial match — follow the learning plan', tone: 'error' }

      const llm = await completeJSON<{
        assessment: string
        interviewPrep: string[]
        risks: string[]
        tailoredAdvice: string
      }>(
        'You are a hiring manager and interview coach. Compare a candidate against a job description honestly and kindly.',
        `JOB:\n${jd}\n\nRESUME:\n${resume}\n\nMatch score: ${score}% (skill coverage ${Math.round(skillCoverage)}%). Missing skills: ${missingSkills.join(', ') || 'none'}.`,
        '{"assessment":"2-3 sentence honest fit assessment","interviewPrep":["2-3 likely interview topics given the gaps"],"risks":["1-2 red flags a recruiter may raise"],"tailoredAdvice":"one actionable line to improve candidacy"}',
      )

      return c.json({
        agent: 'jd-matcher',
        matchScore: score,
        verdict,
        breakdown: {
          skillCoverage,
          matchedSkills,
          missingSkills,
          resumeYears,
          requiredYears,
          yearsGap,
          jdSkillCount: jdSkills.length,
          resumeSkillCount: resumeSkills.length,
        },
        jdInsights: {
          title: targetRole?.title ?? 'Undetected role',
          primaryCategory: targetRole?.category ?? 'general',
          requiredSkills: jdSkills,
          niceToHave: niceToHaveSkills,
        },
        targetRole: targetRole
          ? ROLES.find((r) => r.title === targetRole.title) ?? null
          : null,
        learningPlan,
        candidate: {
          detectedRoles: resumeInfo.roles,
          experienceYears: resumeYears,
        },
        llm: llm ? { ...llm, engine: providerLabel() } : null,
      })
    })
  } catch (error) {
    console.error('JDMatcher error:', error)
    return c.json({ error: 'JD matching failed' }, 500)
  }
}
