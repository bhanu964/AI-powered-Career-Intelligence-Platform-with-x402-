import { useWallet } from '@txnlab/use-wallet-react'
import { useState } from 'react'
import AgentPanel from '../components/AgentPanel'
import ResumeUploader from '../components/ResumeUploader'
import SkillChips from '../components/SkillChips'
import { callAgent } from '../utils/api'
import { SAMPLE_RESUME } from '../utils/samples'
import type { JobMapResult } from '../utils/types'

const DEMAND_BADGE: Record<string, string> = {
  'very-high': 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10',
  high: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10',
  medium: 'text-amber-300 border-amber-500/40 bg-amber-500/10',
  low: 'text-slate-300 border-slate-500/40 bg-slate-500/10',
}

export default function JobMap() {
  const { activeAddress, signTransactions } = useWallet()
  const [resume, setResume] = useState('')
  const [skills, setSkills] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<JobMapResult | null>(null)
  const [duration, setDuration] = useState<number>(0)

  const run = async () => {
    if (!resume.trim() && !skills.trim()) {
      setError('Paste a resume or list your skills.')
      return
    }
    setLoading(true)
    setError('')
    const start = performance.now()
    try {
      const wallet = activeAddress ? { address: activeAddress, signTransactions } : null
      const body: Record<string, unknown> = { resume: resume.trim() || undefined }
      if (skills.trim()) {
        body.skills = skills.split(',').map((s) => s.trim()).filter(Boolean)
      }
      const data = await callAgent('/api/job-map', body, wallet)
      setResult(data as JobMapResult)
      setDuration(Math.round(performance.now() - start))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Job mapping failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="text-center mb-10">
        <div className="section-label mb-2">Job Market Agent</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
          Map your skills to <span className="gradient-text">real jobs</span>
        </h1>
        <p className="text-slate-400 mt-3 max-w-xl mx-auto">
          See which roles your profile matches best, with salary bands, demand and live-style job listings.
        </p>
      </div>

      <div className="glass p-5 max-w-3xl mx-auto space-y-4">
        <div>
          <ResumeUploader
            value={resume}
            onChange={setResume}
            label="📄 Resume (optional)"
            sampleText={SAMPLE_RESUME}
            placeholder="Paste your resume…"
            rows={5}
          />
        </div>
        <div className="divider text-xs text-slate-500">or</div>
        <div>
          <label className="font-display font-semibold text-slate-200 block mb-2">🛠️ Skills (comma separated)</label>
          <input
            className="volt-input"
            placeholder="React, Node.js, Python, Docker…"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />
        </div>
        <div className="flex flex-col items-center gap-3">
          <button className="btn-volt w-full max-w-sm text-base" onClick={run} disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Job Market agent running…
              </span>
            ) : (
              '🗺️ Map My Profile'
            )}
          </button>
          {error && <div className="text-sm text-rose-300">{error}</div>}
        </div>
      </div>

      {result && (
        <div className="mt-10 space-y-6">
          <AgentPanel name="Job Market Agent" role="role matching · live job intelligence" icon="🗺️" durationMs={duration}>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <div className="section-label mb-2">Your detected skills ({result.profile.skills.length})</div>
                <SkillChips skills={result.profile.skills} />
              </div>
              <div>
                <div className="section-label mb-2">Best role fit</div>
                {result.profile.bestRole && (
                  <div className="glass-deep rounded-xl p-4 inline-block">
                    <div className="font-display font-bold text-white text-lg">{result.profile.bestRole.title}</div>
                    <div className="text-sm text-cyan-300">{result.profile.bestRole.score}% match</div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="section-label mb-3">Top matching roles</div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.topRoles.map((role) => (
                  <div key={role.title} className="glass-deep rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-display font-semibold text-white">{role.title}</div>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${DEMAND_BADGE[role.demand]}`}>
                        {role.demand.replace('-', ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">{role.salaryRange.mid}</div>
                    <div className="text-xs text-slate-500">{role.skillCoverage}% skill overlap</div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-1000"
                        style={{ width: `${role.score}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-emerald-300">✓ {role.matchedSkills.slice(0, 4).join(', ')}</div>
                    <div className="text-[11px] text-rose-300">+ {role.missingSkills.slice(0, 3).join(', ')}</div>
                  </div>
                ))}
              </div>
            </div>
          </AgentPanel>

          {result.llm && (
            <AgentPanel name="AI Market Strategist" role={`Positioning & next move · ${result.llm.engine}`} icon="📈">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="glass-deep rounded-xl p-4">
                  <div className="section-label mb-2 text-emerald-400">💡 Why the top role fits</div>
                  <div className="text-sm text-slate-300 leading-relaxed">{result.llm.bestRoleAdvice}</div>
                </div>
                <div className="glass-deep rounded-xl p-4">
                  <div className="section-label mb-2 text-cyan-400">🎯 How to position yourself</div>
                  <div className="text-sm text-slate-300 leading-relaxed">{result.llm.positioning}</div>
                </div>
                <div className="glass-deep rounded-xl p-4">
                  <div className="section-label mb-2 text-amber-400">🏃 Next step</div>
                  <div className="text-sm text-slate-300 leading-relaxed">{result.llm.nextStep}</div>
                </div>
              </div>
            </AgentPanel>
          )}

          <AgentPanel name="Live-style Listings" role="Market Agent · curated openings" icon="💼">
            <div className="space-y-3">
              {result.listings.map((job) => (
                <div key={`${job.title}-${job.company}`} className="glass-deep rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1">
                    <div className="font-display font-semibold text-white">{job.title}</div>
                    <div className="text-sm text-slate-400">
                      {job.company} · {job.location} · {job.type}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {job.skills.slice(0, 4).map((s) => (
                        <span key={s} className="skill-chip">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display font-bold text-cyan-300 text-lg">{job.salary}</div>
                    <div className="text-[11px] text-slate-500">{job.posted}</div>
                    <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {job.match}% match
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </AgentPanel>
        </div>
      )}
    </div>
  )
}
