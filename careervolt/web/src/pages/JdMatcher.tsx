import { useWallet } from '@txnlab/use-wallet-react'
import { useState } from 'react'
import AgentPanel from '../components/AgentPanel'
import ResumeUploader from '../components/ResumeUploader'
import ScoreRing from '../components/ScoreRing'
import SkillChips from '../components/SkillChips'
import { callAgent } from '../utils/api'
import { SAMPLE_JD, SAMPLE_RESUME } from '../utils/samples'
import type { JdMatchResult } from '../utils/types'

const VERDICT_STYLE: Record<string, string> = {
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  error: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
}

const PRIORITY_STYLE: Record<string, string> = {
  critical: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  recommended: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  optional: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
}

export default function JdMatcher() {
  const { activeAddress, signTransactions } = useWallet()
  const [jd, setJd] = useState('')
  const [resume, setResume] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<JdMatchResult | null>(null)
  const [duration, setDuration] = useState<number>(0)

  const runMatch = async () => {
    if (!jd.trim() || !resume.trim()) {
      setError('Paste both a job description and your resume.')
      return
    }
    setLoading(true)
    setError('')
    const start = performance.now()
    try {
      const wallet = activeAddress ? { address: activeAddress, signTransactions } : null
      const data = await callAgent('/api/jd-match', { jd, resume }, wallet)
      setResult(data as JdMatchResult)
      setDuration(Math.round(performance.now() - start))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Match failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="text-center mb-10">
        <div className="section-label mb-2">JD Matcher Agent</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
          How close are you to <span className="gradient-text">this job?</span>
        </h1>
        <p className="text-slate-400 mt-3 max-w-xl mx-auto">
          Paste any job description and your resume — get a match score, skill gaps and an exact learning plan to reach 80%+.
        </p>
      </div>

      {/* Inputs */}
      <div className="grid md:grid-cols-2 gap-5 mb-6">
        <div className="glass p-5">
          <div className="flex items-center justify-between mb-3">
            <label className="font-display font-semibold text-slate-200">📋 Job Description</label>
            <button className="text-xs text-cyan-300 hover:text-cyan-200" onClick={() => setJd(SAMPLE_JD)}>
              Load sample
            </button>
          </div>
          <textarea
            className="volt-textarea"
            placeholder="Paste the job description here…"
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={9}
          />
        </div>
        <div className="glass p-5">
          <ResumeUploader
            value={resume}
            onChange={setResume}
            label="📄 Your Resume"
            sampleText={SAMPLE_RESUME}
            placeholder="Paste your resume text here…"
            rows={9}
            hint="Upload a PDF / DOCX / TXT or paste your resume."
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button className="btn-volt w-full max-w-sm text-base" onClick={runMatch} disabled={loading}>
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              Matcher agent running…
            </span>
          ) : (
            '⚡ Analyze Match'
          )}
        </button>
        {error && <div className="text-sm text-rose-300">{error}</div>}
      </div>

      {/* Results */}
      {result && (
        <div className="mt-10 space-y-6">
          <AgentPanel name="JD Matcher Agent" role="skill extraction → overlap analysis → learning plan" icon="🎯" durationMs={duration}>
            <div className="grid md:grid-cols-[auto_1fr] gap-8 items-center">
              <ScoreRing value={result.matchScore} label="Match Score" sublabel={`${result.breakdown.jdSkillCount} required skills`} />

              <div className="space-y-4">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold ${VERDICT_STYLE[result.verdict.tone]}`}>
                  {result.verdict.label}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                  {[
                    ['Skill Coverage', `${result.breakdown.skillCoverage}%`],
                    ['Matched', `${result.breakdown.matchedSkills.length}/${result.breakdown.jdSkillCount}`],
                    ['Your Experience', `${result.breakdown.resumeYears}y`],
                    ['Required', `${result.breakdown.requiredYears}y`],
                  ].map(([label, value]) => (
                    <div key={label} className="glass-deep rounded-xl p-3">
                      <div className="font-display text-lg font-bold text-white">{value}</div>
                      <div className="text-[11px] text-slate-500">{label}</div>
                    </div>
                  ))}
                </div>

                <div className="text-sm text-slate-400">
                  Detected role in JD:{' '}
                  <span className="text-cyan-300 font-medium">{result.jdInsights.title}</span>
                  {result.breakdown.yearsGap > 0 && (
                    <span className="text-amber-300"> · {result.breakdown.yearsGap}y experience gap</span>
                  )}
                </div>
              </div>
            </div>
          </AgentPanel>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Skill breakdown */}
            <AgentPanel name="Skill Overlap" role="Matcher Agent · keyword analysis" icon="⚖️">
              <div className="space-y-4">
                <div>
                  <div className="section-label mb-2">✅ Matched ({result.breakdown.matchedSkills.length})</div>
                  <SkillChips skills={result.breakdown.matchedSkills} matched={result.breakdown.matchedSkills} />
                </div>
                <div>
                  <div className="section-label mb-2 text-rose-400">❌ Missing to reach 80% ({result.breakdown.missingSkills.length})</div>
                  <SkillChips skills={result.breakdown.missingSkills} matched={[]} />
                </div>
                {result.jdInsights.niceToHave.length > 0 && (
                  <div>
                    <div className="section-label mb-2 text-slate-400">⭐ Nice to have in this role</div>
                    <SkillChips skills={result.jdInsights.niceToHave} matched={[]} />
                  </div>
                )}
              </div>
            </AgentPanel>

            {/* Learning plan */}
            <AgentPanel name="What to Learn" role="Learning Plan Agent · to hit 80%+" icon="📚">
              {result.learningPlan.length === 0 ? (
                <div className="text-sm text-emerald-300">
                  You already cover the required skills. Focus on the interview and system design prep!
                </div>
              ) : (
                <div className="space-y-3">
                  {result.learningPlan.map((item) => (
                    <div key={item.skill} className="glass-deep rounded-xl p-4">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-display font-semibold text-white">{item.skill}</span>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${PRIORITY_STYLE[item.priority]}`}>
                          {item.priority}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">{item.timeEstimate}</div>
                      <ul className="mt-2 space-y-1 text-xs text-slate-300">
                        <li className="text-cyan-300">🎓 {item.courses[0]}</li>
                        <li>🛠️ {item.practice[0]}</li>
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </AgentPanel>
          </div>

          {result.targetRole && (
            <AgentPanel name="Role Intelligence" role="Market Agent · target role" icon="💼">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="glass-deep rounded-xl p-4">
                  <div className="section-label mb-1">Role</div>
                  <div className="font-display font-semibold text-white">{result.targetRole.title}</div>
                  <div className="text-xs text-slate-500 mt-1">{result.targetRole.summary}</div>
                </div>
                <div className="glass-deep rounded-xl p-4">
                  <div className="section-label mb-1">Salary (India)</div>
                  <div className="font-display font-semibold text-white">{result.targetRole.salaryRange.mid}</div>
                  <div className="text-xs text-slate-500 mt-1">mid-level band</div>
                </div>
                <div className="glass-deep rounded-xl p-4">
                  <div className="section-label mb-1">Market Demand</div>
                  <div className="font-display font-semibold text-white capitalize">{result.targetRole.demand.replace('-', ' ')}</div>
                  <div className="text-xs text-slate-500 mt-1">across current openings</div>
                </div>
              </div>
            </AgentPanel>
          )}

          {result.llm && (
            <AgentPanel name="AI Hiring Coach" role={`Honest fit assessment · ${result.llm.engine}`} icon="🎓">
              <div className="space-y-5">
                <div className="text-sm text-slate-300 leading-relaxed">{result.llm.assessment}</div>
                <div className="text-sm text-slate-300 leading-relaxed border-l-2 border-cyan-500/40 pl-3">
                  {result.llm.tailoredAdvice}
                </div>
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <div className="section-label mb-2 text-cyan-400">🎤 Likely interview topics</div>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {result.llm.interviewPrep.map((s, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-cyan-400 shrink-0">▸</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="section-label mb-2 text-rose-400">⚠️ Watch out for</div>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {result.llm.risks.map((s, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="text-rose-400 shrink-0">!</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </AgentPanel>
          )}
        </div>
      )}
    </div>
  )
}
