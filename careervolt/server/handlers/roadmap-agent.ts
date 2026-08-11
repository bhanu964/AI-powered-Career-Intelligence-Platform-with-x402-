/**
 * Roadmap Agent
 * Generates a personalized career roadmap for a target role by
 * combining the candidate's current skills with role milestones.
 */

import type { Context } from 'hono'
import { extractAll, skillOverlap } from './shared'
import { completeJSON, providerLabel } from '../lib/llm'
import { ROADMAPS, ROLES } from '../data/knowledge'

interface RoadmapRequest {
  role: string
  resume?: string
}

export function handleRoadmapRequest(c: Context) {
  try {
    console.log('✓ ROADMAP AGENT executing')
    return ((c.req.json() as unknown) as Promise<RoadmapRequest>).then(async ({ role, resume }) => {
      const target = ROLES.find(
        (r) => r.title.toLowerCase() === role.toLowerCase() || r.aliases.some((a) => a === role.toLowerCase()),
      )
      if (!target) {
        return c.json({
          error: `Role "${role}" not found in knowledge base`,
          availableRoles: ROLES.map((r) => r.title),
        }, 400)
      }

      const roadmap = ROADMAPS.find((r) => r.role === target.title)
      const resumeSkills = resume?.trim() ? extractAll(resume).skills.map((s) => s.name) : []
      const gap = resume?.trim() ? skillOverlap(resumeSkills, target.coreSkills) : null

      const personalization = {
        readySkills: gap?.matched ?? [],
        focusFirst: (gap?.missing ?? target.coreSkills).slice(0, 4),
        readiness: gap ? Math.round((gap.matched.length / target.coreSkills.length) * 100) : 0,
      }

      const totalWeeks = (roadmap?.phases ?? []).reduce((acc, p) => {
        const weeks = parseInt(p.duration.match(/(\d+)/)?.[0] ?? '6', 10)
        return acc + weeks
      }, 0)

      const llm = await completeJSON<{
        overview: string
        weeklyCadence: string
        commonMistakes: string[]
      }>(
        'You are a senior career mentor. Turn a career roadmap into motivating, specific guidance.',
        `Target role: ${target.title}. Readiness: ${personalization.readiness}% (focus first: ${personalization.focusFirst.join(', ')}). Estimated duration: ${totalWeeks} weeks.`,
        '{"overview":"2-3 sentence motivational overview","weeklyCadence":"concrete weekly schedule suggestion","commonMistakes":["2-3 mistakes to avoid"]}',
      )

      return c.json({
        agent: 'roadmap-agent',
        role: target.title,
        roleMeta: {
          summary: target.summary,
          demand: target.demand,
          salaryRange: target.salaryRange,
          category: target.category,
        },
        phases: roadmap?.phases ?? [],
        estimatedDurationWeeks: totalWeeks,
        coreSkills: target.coreSkills,
        niceToHave: target.niceToHave,
        personalization,
        llm: llm ? { ...llm, engine: providerLabel() } : null,
      })
    })
  } catch (error) {
    console.error('Roadmap error:', error)
    return c.json({ error: 'Roadmap generation failed' }, 500)
  }
}
