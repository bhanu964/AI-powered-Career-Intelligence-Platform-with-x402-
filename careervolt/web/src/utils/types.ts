export interface ExtractedSkill {
  name: string
  category: string
  weight: number
  icon?: string
}

export interface DetectedRole {
  title: string
  category: string
  level: string
  confidence: number
}

export interface LearningItem {
  skill: string
  courses: string[]
  practice: string[]
  timeEstimate: string
  priority: 'critical' | 'recommended' | 'optional'
}

export interface ResumeAnalysis {
  agent: string
  scorecard: {
    atsScore: number
    skillsFound: number
    actionVerbs: number
    quantifiedMetrics: number
    wordCount: number
    yearsExperience: number
  }
  extracted: {
    skills: ExtractedSkill[]
    skillsByCategory: Record<string, number>
    roles: DetectedRole[]
    education: string[]
    contact: { email?: string; phone?: string; linkedin?: string }
    sections: string[]
  }
  suggestions: string[]
  llm?: {
    summary: string
    strengths: string[]
    improvements: string[]
    candidateTitle: string
    engine?: string
  }
}

export interface JdMatchResult {
  agent: string
  matchScore: number
  verdict: { label: string; tone: 'success' | 'warning' | 'error' }
  breakdown: {
    skillCoverage: number
    matchedSkills: string[]
    missingSkills: string[]
    resumeYears: number
    requiredYears: number
    yearsGap: number
    jdSkillCount: number
    resumeSkillCount: number
  }
  jdInsights: {
    title: string
    primaryCategory: string
    requiredSkills: string[]
    niceToHave: string[]
  }
  targetRole: {
    title: string
    category: string
    demand: string
    salaryRange: { entry: string; mid: string; senior: string }
    summary: string
  } | null
  learningPlan: LearningItem[]
  candidate: { detectedRoles: DetectedRole[]; experienceYears: number }
  llm?: {
    assessment: string
    interviewPrep: string[]
    risks: string[]
    tailoredAdvice: string
    engine?: string
  }
}

export interface RoadmapPhase {
  title: string
  duration: string
  focus: string[]
  deliverables: string[]
  milestones: string[]
}

export interface RoadmapResult {
  agent: string
  role: string
  roleMeta: {
    summary: string
    demand: string
    salaryRange: { entry: string; mid: string; senior: string }
    category: string
  }
  phases: RoadmapPhase[]
  estimatedDurationWeeks: number
  coreSkills: string[]
  niceToHave: string[]
  personalization: {
    readySkills: string[]
    focusFirst: string[]
    readiness: number
  }
  llm?: {
    overview: string
    weeklyCadence: string
    commonMistakes: string[]
    engine?: string
  }
}

export interface RoleInfo {
  title: string
  category: string
  level: string
  demand: string
  salaryRange: { entry: string; mid: string; senior: string }
  coreSkills: string[]
  summary: string
}

export interface JobListing {
  title: string
  company: string
  location: string
  type: string
  salary: string
  skills: string[]
  match: number
  posted: string
}

export interface JobMapResult {
  agent: string
  topRoles: Array<{
    title: string
    category: string
    demand: string
    salaryRange: { entry: string; mid: string; senior: string }
    score: number
    skillCoverage: number
    matchedSkills: string[]
    missingSkills: string[]
    summary: string
  }>
  listings: JobListing[]
  demandStats: Record<string, number>
  profile: { skills: string[]; topMatches: string[]; bestRole: { title: string; score: number } | null }
  llm?: {
    bestRoleAdvice: string
    positioning: string
    nextStep: string
    engine?: string
  }
}

export interface CopilotResult {
  agent: string
  topic: string
  answer: string[]
  confidence: number
  engine?: string
  quickFollowUps: string[]
}

export interface InterviewResult {
  agent: string
  mode: 'interview' | 'salary'
  round: number
  question: string
  questionType: 'technical' | 'behavioral'
  done: boolean
  feedback?: string
  score?: number
  tips?: string[]
  counterLines?: string[]
  verdict?: { label: string; tone: string }
  engine?: string
}
