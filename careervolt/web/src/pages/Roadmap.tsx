import { useWallet } from '@txnlab/use-wallet-react'
import { useEffect, useState } from 'react'
import AgentPanel from '../components/AgentPanel'
import ResumeUploader from '../components/ResumeUploader'
import SkillChips from '../components/SkillChips'
import { callAgent } from '../utils/api'
import { SAMPLE_RESUME } from '../utils/samples'
import type { RoadmapResult, RoleInfo } from '../utils/types'

const DEMAND_STYLE: Record<string, string> = {
  'very-high': 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  high: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  medium: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  low: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
}

export default function Roadmap() {
  const { activeAddress, signTransactions } = useWallet()
  const [roles, setRoles] = useState<RoleInfo[]>([])
  const [role, setRole] = useState('')
  const [resume, setResume] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<RoadmapResult | null>(null)
  const [duration, setDuration] = useState<number>(0)

  useEffect(() => {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4021'
    fetch(`${apiBaseUrl}/api/roles`)
      .then((r) => r.json())
      .then((data) => {
        setRoles(data.roles as RoleInfo[])
        if (data.roles?.length) setRole(data.roles[0].title)
      })
      .catch(() => setError('Could not load roles — is the server running?'))
  }, [])

  const generate = async () => {
    if (!role) return
    setLoading(true)
    setError('')
    const start = performance.now()
    try {
      const wallet = activeAddress ? { address: activeAddress, signTransactions } : null
      const data = await callAgent('/api/roadmap', { role, resume: resume.trim() || undefined }, wallet)
      setResult(data as RoadmapResult)
      setDuration(Math.round(performance.now() - start))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Roadmap generation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="text-center mb-10">
        <div className="section-label mb-2">Roadmap Agent</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
          Your career <span className="gradient-text">roadmap</span>
        </h1>
        <p className="text-slate-400 mt-3 max-w-xl mx-auto">
          Pick a target role (optionally add your resume) and get a phase-by-phase roadmap with weekly milestones.
        </p>
      </div>

      <div className="glass p-5 max-w-3xl mx-auto space-y-4">
        <div>
          <label className="font-display font-semibold text-slate-200 block mb-2">🎯 Target Role</label>
          <select className="volt-input" value={role} onChange={(e) => setRole(e.target.value)}>
            {roles.map((r) => (
              <option key={r.title} value={r.title}>
                {r.title} — {r.salaryRange.mid}
              </option>
            ))}
          </select>
        </div>
        <div>
          <ResumeUploader
            value={resume}
            onChange={setResume}
            label="📄 Resume (optional — personalizes your roadmap)"
            sampleText={SAMPLE_RESUME}
            placeholder="Paste your resume to skip skills you already have…"
            rows={5}
          />
        </div>
        <div className="flex flex-col items-center gap-3">
          <button className="btn-volt w-full max-w-sm text-base" onClick={generate} disabled={loading || !role}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Roadmap agent running…
              </span>
            ) : (
              '🧭 Generate Roadmap'
            )}
          </button>
          {error && <div className="text-sm text-rose-300">{error}</div>}
        </div>
      </div>

      {result && (
        <div className="mt-10 space-y-6">
          <AgentPanel name="Roadmap Agent" role="career architecture · milestone planning" icon="🧭" durationMs={duration}>
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div>
                <div className="font-display text-2xl font-bold text-white">{result.role}</div>
                <div className="text-sm text-slate-400">{result.roleMeta.summary}</div>
              </div>
              <div className="flex gap-3 ml-auto">
                <div className="glass-deep rounded-xl px-4 py-2 text-center">
                  <div className="font-display font-bold text-white">{result.estimatedDurationWeeks}w</div>
                  <div className="text-[10px] text-slate-500">estimate</div>
                </div>
                <div className="glass-deep rounded-xl px-4 py-2 text-center">
                  <div className="font-display font-bold text-white">{result.roleMeta.salaryRange.mid}</div>
                  <div className="text-[10px] text-slate-500">mid salary</div>
                </div>
                <div className={`glass-deep rounded-xl px-4 py-2 text-center border ${DEMAND_STYLE[result.roleMeta.demand]}`}>
                  <div className="font-display font-bold capitalize">{result.roleMeta.demand.replace('-', ' ')}</div>
                  <div className="text-[10px] text-slate-500">demand</div>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="section-label mb-2">✅ Skills you already have</div>
                <SkillChips skills={result.personalization.readySkills} matched={result.personalization.readySkills} />
              </div>
              <div>
                <div className="section-label mb-2 text-amber-400">🎯 Focus first ({result.personalization.readiness}% ready)</div>
                <SkillChips skills={result.personalization.focusFirst} matched={[]} />
              </div>
            </div>

            {result.llm && (
              <div className="mt-6 space-y-4">
                <div className="text-sm text-slate-300 leading-relaxed">{result.llm.overview}</div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="glass-deep rounded-xl p-4">
                    <div className="section-label mb-2 text-cyan-400">📅 Weekly cadence</div>
                    <div className="text-sm text-slate-300">{result.llm.weeklyCadence}</div>
                  </div>
                  <div className="glass-deep rounded-xl p-4">
                    <div className="section-label mb-2 text-rose-400">🚫 Common mistakes to avoid</div>
                    <ul className="space-y-1.5 text-sm text-slate-300">
                      {result.llm.commonMistakes.map((m, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-rose-400 shrink-0">·</span>
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </AgentPanel>

          {/* Phases timeline */}
          <div className="glass p-6 md:p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br from-cyan-500/30 to-teal-500/20 border border-cyan-500/30">🗓️</div>
              <div>
                <div className="font-display font-semibold text-slate-100">Phase Timeline</div>
                <div className="text-xs text-slate-400">4 phases · {result.estimatedDurationWeeks} weeks to job-ready</div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute left-[4px] top-2 bottom-2 w-px bg-gradient-to-b from-indigo-500 via-cyan-500 to-transparent" />
              <div className="space-y-8">
                {result.phases.map((phase, idx) => (
                  <div key={phase.title} className="relative pl-8">
                    <div className="timeline-dot" />
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="font-display text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Phase {idx + 1}
                      </span>
                      <h3 className="font-display font-semibold text-white text-lg">{phase.title}</h3>
                      <span className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 rounded-full">
                        {phase.duration}
                      </span>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3">
                      <div className="glass-deep rounded-xl p-3">
                        <div className="section-label mb-1.5">📚 Learn</div>
                        <div className="flex flex-wrap gap-1.5">
                          {phase.focus.map((f) => (
                            <span key={f} className="skill-chip">{f}</span>
                          ))}
                        </div>
                      </div>
                      <div className="glass-deep rounded-xl p-3">
                        <div className="section-label mb-1.5">🛠️ Deliverables</div>
                        <ul className="text-xs text-slate-300 space-y-1">
                          {phase.deliverables.map((d) => (
                            <li key={d}>· {d}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="glass-deep rounded-xl p-3">
                        <div className="section-label mb-1.5">🏁 Milestone</div>
                        <div className="text-xs text-emerald-300 font-medium">{phase.milestones[0]}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
