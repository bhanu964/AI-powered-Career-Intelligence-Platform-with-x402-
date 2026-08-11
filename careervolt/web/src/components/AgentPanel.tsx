import type { ReactNode } from 'react'

interface AgentPanelProps {
  name: string
  role: string
  icon: string
  durationMs?: number
  children: ReactNode
}

export default function AgentPanel({ name, role, icon, durationMs, children }: AgentPanelProps) {
  return (
    <section className="glass p-6 md:p-8">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 bg-gradient-to-br from-indigo-500/30 to-cyan-500/20 border border-indigo-500/30">
          {icon}
        </div>
        <div className="flex-1">
          <div className="font-display font-semibold text-slate-100">{name}</div>
          <div className="text-xs text-slate-400">{role}</div>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            analyzed
          </span>
          {typeof durationMs === 'number' && (
            <div className="text-[11px] text-slate-500 mt-1">{durationMs}ms</div>
          )}
        </div>
      </div>
      {children}
    </section>
  )
}
