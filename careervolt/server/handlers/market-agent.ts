/**
 * Job Market Agent
 * Maps a candidate's skill set to in-demand roles and live-style
 * job listings with match percentages.
 */

import type { Context } from 'hono'
import { extractAll, computeMatchScore } from './shared'
import { completeJSON, providerLabel } from '../lib/llm'
import { ROLES, JOB_MARKET } from '../data/knowledge'

interface MarketRequest {
  resume?: string
  skills?: string[]
}

export function handleJobMapRequest(c: Context) {
  try {
    console.log('✓ JOB MARKET AGENT executing')
    return ((c.req.json() as unknown) as Promise<MarketRequest>).then(async ({ resume, skills }) => {
      const inputSkills = skills ?? (resume ? extractAll(resume).skills.map((s) => s.name) : [])
      const uniqueSkills = Array.from(new Set(inputSkills))
      const resumeYears = resume ? extractAll(resume).yearsExperience : 0

      if (uniqueSkills.length === 0) {
        return c.json({ error: 'Provide a resume or a skill list' }, 400)
      }

      const roleMatches = ROLES.map((role) => {
        const { score, matchedSkills, missingSkills, skillCoverage } = computeMatchScore(
          uniqueSkills,
          role.coreSkills,
          resumeYears,
          2,
        )
        return {
          title: role.title,
          category: role.category,
          demand: role.demand,
          salaryRange: role.salaryRange,
          score,
          skillCoverage,
          matchedSkills,
          missingSkills: missingSkills.slice(0, 5),
          summary: role.summary,
        }
      }).sort((a, b) => b.score - a.score)

      const topRoleTitles = roleMatches.slice(0, 3).map((r) => r.title)

      const listings = JOB_MARKET.map((job) => {
        const { score } = computeMatchScore(uniqueSkills, job.skills, resumeYears, 2)
        return { ...job, match: score }
      }).sort((a, b) => b.match - a.match)

      const demandStats = roleMatches.reduce<Record<string, number>>((acc, r) => {
        acc[r.demand] = (acc[r.demand] || 0) + 1
        return acc
      }, {})

      const llm = await completeJSON<{
        bestRoleAdvice: string
        positioning: string
        nextStep: string
      }>(
        'You are a job-market strategist for the India tech market. Turn a skill-to-role mapping into career guidance.',
        `Candidate skills: ${uniqueSkills.join(', ')}. Top roles: ${roleMatches.slice(0, 3).map((r) => `${r.title} (${r.score}%)`).join(', ')}.`,
        '{"bestRoleAdvice":"why the top role fits","positioning":"how to position the resume/headline","nextStep":"one concrete next action"}',
      )

      return c.json({
        agent: 'job-market-agent',
        topRoles: roleMatches.slice(0, 6),
        listings: listings.slice(0, 6),
        demandStats,
        profile: {
          skills: uniqueSkills,
          topMatches: topRoleTitles,
          bestRole: roleMatches[0] ?? null,
        },
        llm: llm ? { ...llm, engine: providerLabel() } : null,
      })
    })
  } catch (error) {
    console.error('JobMarket error:', error)
    return c.json({ error: 'Job mapping failed' }, 500)
  }
}
