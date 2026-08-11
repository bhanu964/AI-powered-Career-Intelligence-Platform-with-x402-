import { useEffect, useState } from 'react'

interface ScoreRingProps {
  value: number
  size?: number
  label?: string
  sublabel?: string
  tone?: 'indigo' | 'cyan' | 'emerald' | 'rose'
}

const COLORS: Record<string, { from: string; to: string }> = {
  indigo: { from: '#6366f1', to: '#22d3ee' },
  cyan: { from: '#06b6d4', to: '#22d3ee' },
  emerald: { from: '#10b981', to: '#34d399' },
  rose: { from: '#f43f5e', to: '#fb7185' },
}

export default function ScoreRing({ value, size = 150, label, sublabel, tone = 'indigo' }: ScoreRingProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setProgress(value), 150)
    return () => clearTimeout(timer)
  }, [value])

  const stroke = size / 10
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference

  const toneForScore =
    value >= 80 ? 'emerald' : value >= 60 ? 'cyan' : value >= 40 ? 'indigo' : 'rose'

  const active = tone === 'indigo' ? toneForScore : tone

  return (
    <div className="flex flex-col items-center gap-3" style={{ width: size }}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            className="score-ring-track"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#ringGrad-${active})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
          <defs>
            <linearGradient id={`ringGrad-${active}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS[active].from} />
              <stop offset="100%" stopColor={COLORS[active].to} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="score-ring-value font-display text-4xl font-bold" data-tone={active}>
            {Math.round(progress)}
            <span className="text-lg opacity-60">%</span>
          </span>
        </div>
      </div>
      {label && <div className="font-display text-sm font-semibold text-slate-300">{label}</div>}
      {sublabel && <div className="text-xs text-slate-500 -mt-2">{sublabel}</div>}
    </div>
  )
}
