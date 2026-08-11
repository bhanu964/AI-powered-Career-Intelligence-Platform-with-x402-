import { useWallet } from '@txnlab/use-wallet-react'
import { useState } from 'react'
import AgentPanel from '../components/AgentPanel'
import ResumeUploader from '../components/ResumeUploader'
import ScoreRing from '../components/ScoreRing'
import SkillChips from '../components/SkillChips'
import { callAgent } from '../utils/api'
import { SAMPLE_RESUME } from '../utils/samples'
import type { ResumeAnalysis } from '../utils/types'

export default function ResumeAnalyzer() {
  const { activeAddress, signTransactions } = useWallet()
  const [resume, setResume] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ResumeAnalysis | null>(null)
  const [duration, setDuration] = useState<number>(0)

  const run = async () => {
    if (!resume.trim()) {
      setError('Paste your resume text first.')
      return
    }
    setLoading(true)
    setError('')
    const start = performance.now()
    try {
      const wallet = activeAddress ? { address: activeAddress, signTransactions } : null
      const data = await callAgent('/api/analyze/resume', { resume }, wallet)
      setResult(data as ResumeAnalysis)
      setDuration(Math.round(performance.now() - start))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const atsTone = result ? (result.scorecard.atsScore >= 75 ? 'emerald' : result.scorecard.atsScore >= 50 ? 'cyan' : 'rose') : 'indigo'

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="text-center mb-10">
        <div className="section-label mb-2">Resume Analyzer Agent</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
          Your resume, <span className="gradient-text">on ATS steroids</span>
        </h1>
        <p className="text-slate-400 mt-3 max-w-xl mx-auto">
          Paste your resume to get an ATS scorecard, extracted skills, and the exact fixes recruiters and bots look for.
        </p>
      </div>

      <div className="glass p-5 max-w-3xl mx-auto">
        <ResumeUploader
          value={resume}
          onChange={setResume}
          label="📄 Resume"
          sampleText={SAMPLE_RESUME}
          placeholder="Paste your resume here…"
          hint="Paste text or upload a PDF / DOCX / TXT — we extract the text automatically."
        />
        <div className="flex flex-col items-center gap-3 mt-4">
          <button className="btn-volt w-full max-w-sm text-base" onClick={run} disabled={loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Resume Analyzer agent running…
              </span>
            ) : (
              '🔍 Analyze Resume'
            )}
          </button>
          {error && <div className="text-sm text-rose-300">{error}</div>}
        </div>
      </div>

      {result && (
        <div className="mt-10 space-y-6">
          <AgentPanel name="Resume Analyzer Agent" role="ATS scoring · skill & experience extraction" icon="📄" durationMs={duration}>
            <div className="grid md:grid-cols-[auto_1fr] gap-8 items-center">
              <ScoreRing value={result.scorecard.atsScore} label="ATS Score" sublabel="100 = perfect" tone={atsTone} />

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  ['Skills Found', result.scorecard.skillsFound],
                  ['Action Verbs', result.scorecard.actionVerbs],
                  ['Quantified Metrics', result.scorecard.quantifiedMetrics],
                  ['Words', result.scorecard.wordCount],
                  ['Experience', `${result.scorecard.yearsExperience}y`],
                ].map(([label, value]) => (
                  <div key={label} className="glass-deep rounded-xl p-3 text-center">
                    <div className="font-display text-xl font-bold text-white">{value}</div>
                    <div className="text-[11px] text-slate-500 mt-1">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </AgentPanel>

          <div className="grid lg:grid-cols-2 gap-6">
            <AgentPanel name="Extracted Profile" role="Extractor Agent · parsed entities" icon="🔍">
              <div className="space-y-4">
                <div>
                  <div className="section-label mb-2">🛠️ Skills ({result.extracted.skills.length})</div>
                  <SkillChips skills={result.extracted.skills.map((s) => s.name)} icon={result.extracted.skills[0]?.icon} />
                </div>
                {result.extracted.roles.length > 0 && (
                  <div>
                    <div className="section-label mb-2">🎭 Detected Roles</div>
                    <div className="flex flex-wrap gap-2">
                      {result.extracted.roles.map((r) => (
                        <span key={r.title} className="skill-chip">
                          {r.title} · {Math.round(r.confidence * 100)}%
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {result.extracted.education.length > 0 && (
                  <div>
                    <div className="section-label mb-2">🎓 Education</div>
                    <div className="text-sm text-slate-300 space-y-1">
                      {result.extracted.education.map((e, i) => (
                        <div key={i}>{e}</div>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <div className="section-label mb-2">📊 Skills by Category</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(result.extracted.skillsByCategory).map(([cat, count]) => (
                      <span key={cat} className="skill-chip">
                        {cat} × {count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </AgentPanel>

            <AgentPanel name="Improvement Plan" role="Coach Agent · actionable fixes" icon="🚀">
              <ul className="space-y-3">
                {result.suggestions.map((tip, i) => (
                  <li key={i} className="flex gap-3 text-sm text-slate-300 leading-relaxed">
                    <span className="text-cyan-400 font-bold shrink-0">→</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </AgentPanel>
          </div>

          {result.llm && (
            <AgentPanel name="AI Career Coach Review" role={`Deep review · ${result.llm.engine}`} icon="✨">
              <div className="space-y-5">
                <div className="text-sm text-slate-300 leading-relaxed">{result.llm.summary}</div>
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <div className="section-label mb-2 text-emerald-400">💪 Strengths</div>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {result.llm.strengths.map((s, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-emerald-400 shrink-0">✓</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="section-label mb-2 text-amber-400">🎯 Improve</div>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {result.llm.improvements.map((s, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-amber-400 shrink-0">→</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {result.llm.candidateTitle && (
                  <div className="glass-deep rounded-xl p-3 text-sm">
                    <span className="text-slate-500">Best-fit title: </span>
                    <span className="text-cyan-300 font-semibold">{result.llm.candidateTitle}</span>
                  </div>
                )}
              </div>
            </AgentPanel>
          )}
        </div>
      )}
    </div>
  )
}
