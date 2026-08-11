/**
 * Shared text-extraction engine used by every CareerVolt agent.
 * Turn plain job descriptions / resumes into structured skill & role data.
 */

import { SKILLS, ROLES, type SkillDef } from '../data/knowledge'

export interface ExtractedSkill {
  name: string
  category: string
  weight: number
  context?: string
}

export interface ExtractedRole {
  title: string
  category: string
  level: string
  confidence: number
}

export interface ExtractionResult {
  skills: ExtractedSkill[]
  roles: ExtractedRole[]
  yearsExperience: number
  education: string[]
  contact: { email?: string; phone?: string; linkedin?: string }
  actionVerbs: number
  metrics: number
  wordCount: number
  hasObjective: boolean
  hasWorkExperience: boolean
  hasEducation: boolean
  hasProjects: boolean
  sections: string[]
}

const ACTION_VERBS = [
  'developed', 'designed', 'built', 'implemented', 'created', 'improved', 'optimized',
  'led', 'managed', 'launched', 'delivered', 'engineered', 'architected', 'migrated',
  'automated', 'reduced', 'increased', 'spearheaded', 'collaborated', 'mentored',
  'refactored', 'shipped', 'scaled', 'streamlined', 'introduced', 'integrated',
  'deployed', 'analyzed', 'resolved', 'transformed',
]

const METRIC_PATTERN = /\d+(\.\d+)?\s*(%|percent|hours|days|ms|sec|minutes|x|times|users|clients|customers|queries|requests|lines|files|revenue|sales|cost|latency|faster|slower|growth|accuracy)/gi

const EDUCATION_KEYWORDS = ['b.tech', 'b.e', 'm.tech', 'bca', 'mca', 'b.sc', 'm.sc', 'bachelor', 'bachelors', 'master', 'masters', 'phd', 'bs', 'ms degree', 'b.com', 'm.com', 'diploma', 'bachelor of technology', 'bachelor of science', 'master of science', 'bachelor of engineering', 'bachelor of computer applications', 'master of computer applications']

const SECTION_HEADERS: Array<[string, ...string[]]> = [
  ['experience', 'employment', 'work history', 'professional experience'],
  ['education', 'academics', 'academic background'],
  ['skills', 'technical skills', 'core competencies', 'technologies'],
  ['projects', 'personal projects', 'key projects'],
  ['summary', 'objective', 'profile', 'about'],
  ['certifications', 'certificates', 'courses'],
  ['achievements', 'awards', 'honors'],
  ['languages', 'language'],
  ['hobbies', 'interests', 'volunteering', 'activities'],
]

interface CompiledSkill extends SkillDef {
  regexes: RegExp[]
}

const COMPILED_SKILLS: CompiledSkill[] = SKILLS.map((skill) => {
  const aliases = [skill.name.toLowerCase(), ...skill.aliases.map((a) => a.toLowerCase())]
    .filter((a, i, arr) => arr.indexOf(a) === i)
    .filter((a) => a.length > 1)
  const regexes = aliases.map((alias) => {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])`, 'i')
  })
  return { ...skill, regexes }
})

export function toLower(s: string): string {
  return (s || '').toLowerCase()
}

export function extractSkills(text: string, _level: 'light' | 'deep' = 'deep'): ExtractedSkill[] {
  const found: ExtractedSkill[] = []
  const seen = new Set<string>()

  for (const skill of COMPILED_SKILLS) {
    for (const regex of skill.regexes) {
      if (regex.test(text)) {
        if (!seen.has(skill.name)) {
          seen.add(skill.name)
          found.push({ name: skill.name, category: skill.category, weight: skill.weight })
        }
        break
      }
    }
  }
  return found
}

export function detectRole(text: string): ExtractedRole[] {
  const lower = toLower(text)
  const roles: ExtractedRole[] = []

  for (const role of ROLES) {
    const aliases = [role.title.toLowerCase(), ...role.aliases]
    let bestConfidence = 0
    for (const alias of aliases) {
      if (lower.includes(alias)) {
        bestConfidence = Math.max(bestConfidence, alias.length > 10 ? 0.9 : 0.75)
        break
      }
    }
    if (bestConfidence > 0) {
      roles.push({ title: role.title, category: role.category, level: role.level, confidence: bestConfidence })
    }
  }

  return roles.sort((a, b) => b.confidence - a.confidence).slice(0, 3)
}

export function extractExperienceYears(text: string): number {
  const lower = toLower(text)
  const patterns = [
    /(\d+)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience/,
    /(\d+)\s*\+?\s*(?:years?|yrs?)\s+exp/,
    /experience\s*[:\-]?\s*(\d+)\s*(?:years?|yrs?)/,
    /(\d+)\s*\+?\s*years?/,
  ]
  for (const pattern of patterns) {
    const match = lower.match(pattern)
    if (match) {
      const value = parseInt(match[1], 10)
      if (value >= 0 && value <= 45) return value
    }
  }
  return 0
}

export function extractEducation(text: string): string[] {
  const lower = toLower(text)
  const found = new Set<string>()
  for (const keyword of EDUCATION_KEYWORDS) {
    if (lower.includes(keyword)) {
      const idx = lower.indexOf(keyword)
      const ctx = text.slice(Math.max(0, idx - 30), idx + keyword.length + 30).replace(/\s+/g, ' ').trim()
      found.add(ctx.length > 60 ? ctx.slice(0, 60) + '…' : ctx)
    }
  }
  return Array.from(found).slice(0, 3)
}

export function extractContact(text: string): { email?: string; phone?: string; linkedin?: string } {
  const email = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0]
  const phone = text.match(/(\+?\d[\d\s-]{9,}\d)/)?.[0]
  const linkedin = text.match(/(linkedin\.com\/[a-zA-Z0-9._\-/]+)/)?.[0]
  return { email, phone, linkedin }
}

export function analyzeWritingQuality(text: string): { actionVerbs: number; metrics: number; wordCount: number; readingLevel: 'concise' | 'average' | 'verbose' } {
  const lower = toLower(text)
  let actionVerbs = 0
  for (const verb of ACTION_VERBS) {
    const matches = lower.match(new RegExp(`\\b${verb}\\b`, 'g'))
    actionVerbs += matches?.length ?? 0
  }
  const metrics = (text.match(METRIC_PATTERN) || []).length
  const wordCount = (text.trim().split(/\s+/).filter(Boolean)).length
  const readingLevel = wordCount > 1200 ? 'verbose' : wordCount > 450 ? 'average' : 'concise'
  return { actionVerbs, metrics, wordCount, readingLevel }
}

export function detectSections(text: string): string[] {
  const lower = toLower(text)
  const found: string[] = []
  for (const [label, ...keywords] of SECTION_HEADERS) {
    if (keywords.some((k) => lower.includes(k))) found.push(label)
  }
  return found
}

export function extractAll(text: string): ExtractionResult {
  const skills = extractSkills(text)
  const roles = detectRole(text)
  const yearsExperience = extractExperienceYears(text)
  const education = extractEducation(text)
  const contact = extractContact(text)
  const quality = analyzeWritingQuality(text)
  const sections = detectSections(text)

  return {
    skills,
    roles,
    yearsExperience,
    education,
    contact,
    actionVerbs: quality.actionVerbs,
    metrics: quality.metrics,
    wordCount: quality.wordCount,
    hasObjective: sections.includes('summary'),
    hasWorkExperience: sections.includes('experience'),
    hasEducation: sections.includes('education'),
    hasProjects: sections.includes('projects'),
    sections,
  }
}

export function skillOverlap(a: string[], b: string[]): { matched: string[]; missing: string[] } {
  const setB = new Set(b.map((s) => s.toLowerCase()))
  const setA = new Set(a.map((s) => s.toLowerCase()))
  const matched = a.filter((s) => setB.has(s.toLowerCase()))
  const missing = b.filter((s) => !setA.has(s.toLowerCase()))
  return { matched, missing }
}

export function computeMatchScore(
  resumeSkills: string[],
  requiredSkills: string[],
  resumeYears: number,
  requiredYears: number,
): { score: number; matchedSkills: string[]; missingSkills: string[]; skillCoverage: number; yearsGap: number } {
  const { matched, missing } = skillOverlap(resumeSkills, requiredSkills)
  const skillCoverage = requiredSkills.length ? (matched.length / requiredSkills.length) * 100 : 100
  const yearsGap = Math.max(0, requiredYears - resumeYears)
  const yearsScore = requiredYears === 0 ? 100 : Math.min(100, (resumeYears / requiredYears) * 100)

  const score = Math.round(skillCoverage * 0.75 + yearsScore * 0.2 + (matched.length ? 5 : 0))
  return { score: Math.max(0, Math.min(100, score)), matchedSkills: matched, missingSkills: missing, skillCoverage: Math.round(skillCoverage), yearsGap }
}
