interface SkillChipsProps {
  skills: string[]
  matched?: string[]
  icon?: string
}

export default function SkillChips({ skills, matched = [], icon }: SkillChipsProps) {
  if (!skills.length) return <div className="text-xs text-slate-500">None detected</div>

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => {
        const isMatched = matched.includes(skill)
        const isMissing = matched.length > 0 && !isMatched
        const className = isMissing ? 'skill-chip missing' : isMatched ? 'skill-chip matched' : 'skill-chip'
        return (
          <span key={skill} className={className}>
            {icon && <span>{icon}</span>}
            {skill}
          </span>
        )
      })}
    </div>
  )
}
