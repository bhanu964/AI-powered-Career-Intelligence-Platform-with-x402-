import { useWallet } from '@txnlab/use-wallet-react'
import { useEffect, useRef, useState } from 'react'
import AgentPanel from '../components/AgentPanel'
import ResumeUploader from '../components/ResumeUploader'
import { callAgent } from '../utils/api'
import { SAMPLE_RESUME } from '../utils/samples'
import type { InterviewResult, RoleInfo } from '../utils/types'

interface ChatMessage {
  role: 'user' | 'agent'
  kind: 'question' | 'feedback' | 'info' | 'verdict'
  content: string
  score?: number
  tips?: string[]
  counterLines?: string[]
}

const LEVELS = [
  { value: 'entry', label: 'Entry level' },
  { value: 'mid', label: 'Mid level' },
  { value: 'senior', label: 'Senior level' },
]

export default function Interview() {
  const { activeAddress, signTransactions } = useWallet()
  const [roles, setRoles] = useState<RoleInfo[]>([])
  const [role, setRole] = useState('')
  const [level, setLevel] = useState('mid')
  const [mode, setMode] = useState<'interview' | 'salary'>('interview')
  const [type, setType] = useState<'technical' | 'behavioral'>('technical')
  const [resume, setResume] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [round, setRound] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [engine, setEngine] = useState<string | undefined>()
  const bottomRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const call = async (body: Record<string, unknown>): Promise<InterviewResult> => {
    const wallet = activeAddress ? { address: activeAddress, signTransactions } : null
    return callAgent('/api/interview', body, wallet) as Promise<InterviewResult>
  }

  const start = async () => {
    if (!role) return
    setMessages([])
    setRound(1)
    setError('')
    setLoading(true)
    try {
      const res = await call({ mode, role, level, type, round: 1, resume: resume.trim() || undefined })
      setEngine(res.engine)
      setMessages([
        {
          role: 'agent',
          kind: 'question',
          content: res.question,
          tips: res.tips,
        },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start')
    } finally {
      setLoading(false)
    }
  }

  const answer = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setError('')
    setMessages((prev) => [...prev, { role: 'user', kind: 'info', content: text }])
    setLoading(true)
    try {
      const res = await call({
        mode,
        role,
        level,
        type,
        round,
        answer: text,
        question: messages.filter((m) => m.role === 'agent' && m.kind === 'question').at(-1)?.content ?? '',
        resume: resume.trim() || undefined,
      })
      setEngine(res.engine)
      if (res.done) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'agent',
            kind: 'feedback',
            content: res.feedback ?? 'Great session!',
            score: res.score,
            tips: res.tips,
          },
          {
            role: 'agent',
            kind: 'verdict',
            content: res.verdict?.label ?? 'Session complete.',
            tips: res.counterLines,
          },
        ])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'agent',
            kind: 'feedback',
            content: res.feedback ?? '',
            score: res.score,
            tips: res.tips,
          },
          {
            role: 'agent',
            kind: 'question',
            content: res.question,
          },
        ])
        setRound(res.round)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to respond')
    } finally {
      setLoading(false)
    }
  }

  const startLabel = mode === 'salary' ? '💰 Start Salary Drill' : '🎤 Start Mock Interview'

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="text-center mb-10">
        <div className="section-label mb-2">Interview Agent</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
          Mock interview & <span className="gradient-text">salary simulator</span>
        </h1>
        <p className="text-slate-400 mt-3 max-w-xl mx-auto">
          Practice real interview rounds with instant feedback — or rehearse your salary negotiation until it feels natural.
        </p>
      </div>

      <div className="glass p-5 max-w-3xl mx-auto space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="font-display font-semibold text-slate-200 block mb-2">🎯 Target Role</label>
            <select className="volt-input" value={role} onChange={(e) => setRole(e.target.value)}>
              {roles.map((r) => (
                <option key={r.title} value={r.title}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-display font-semibold text-slate-200 block mb-2">📊 Level</label>
            <select className="volt-input" value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="font-display font-semibold text-slate-200 block mb-2">🎛️ Drill</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              className={`rounded-xl px-4 py-3 text-sm font-semibold border transition-all ${
                mode === 'interview'
                  ? 'border-indigo-500/50 bg-indigo-500/15 text-white'
                  : 'border-white/10 text-slate-400 hover:bg-white/5'
              }`}
              onClick={() => setMode('interview')}
            >
              🎤 Mock Interview
            </button>
            <button
              className={`rounded-xl px-4 py-3 text-sm font-semibold border transition-all ${
                mode === 'salary'
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-white'
                  : 'border-white/10 text-slate-400 hover:bg-white/5'
              }`}
              onClick={() => setMode('salary')}
            >
              💰 Salary Negotiation
            </button>
          </div>
        </div>

        {mode === 'interview' && (
          <div>
            <label className="font-display font-semibold text-slate-200 block mb-2">🧠 Question type</label>
            <div className="grid grid-cols-2 gap-2">
              {(['technical', 'behavioral'] as const).map((t) => (
                <button
                  key={t}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold border capitalize transition-all ${
                    type === t
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-white'
                      : 'border-white/10 text-slate-400 hover:bg-white/5'
                  }`}
                  onClick={() => setType(t)}
                >
                  {t === 'technical' ? '⚙️ Technical' : '🗣️ Behavioral'}
                </button>
              ))}
            </div>
          </div>
        )}

        <ResumeUploader
          value={resume}
          onChange={setResume}
          label="📄 Resume (optional — helps the interviewer)"
          sampleText={SAMPLE_RESUME}
          placeholder="Paste your resume so the interviewer can personalize questions…"
          rows={3}
        />

        <div className="flex flex-col items-center gap-3 pt-1">
          <button className="btn-volt w-full max-w-sm text-base" onClick={start} disabled={loading || !role}>
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Interview agent running…
              </span>
            ) : (
              startLabel
            )}
          </button>
          {error && <div className="text-sm text-rose-300">{error}</div>}
        </div>
      </div>

      {messages.length > 0 && (
        <div className="mt-10">
          <AgentPanel name="Interview Agent" role="live Q&A · scored feedback" icon={mode === 'salary' ? '💰' : '🎤'} durationMs={0}>
            <div className="flex items-center gap-2 mb-5 flex-wrap">
              <span className="skill-chip">Round {round}/5</span>
              <span className="skill-chip">{mode === 'salary' ? 'Salary drill' : type}</span>
              <span className="skill-chip">{role}</span>
              {engine && <span className="skill-chip text-emerald-300 border-emerald-500/30 bg-emerald-500/10">{engine} engine</span>}
            </div>

            <div className="space-y-4 max-h-[560px] overflow-y-auto pr-2">
              {messages.map((msg, i) => {
                if (msg.kind === 'verdict') {
                  return (
                    <div key={i} className="glass-deep rounded-2xl border-emerald-500/40 bg-emerald-500/5 p-5">
                      <div className="font-display font-semibold text-emerald-300 mb-2">🏁 {msg.content}</div>
                      {msg.tips && msg.tips.length > 0 && (
                        <div className="space-y-1.5 text-sm text-slate-300">
                          {msg.tips.map((t, j) => (
                            <div key={j} className="flex gap-2">
                              <span className="text-emerald-400 shrink-0">“</span>
                              {t}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                }
                if (msg.role === 'user') {
                  return (
                    <div key={i} className="flex justify-end">
                      <div className="max-w-[80%] rounded-2xl px-4 py-3 text-sm bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/20">
                        {msg.content}
                      </div>
                    </div>
                  )
                }
                if (msg.kind === 'question') {
                  return (
                    <div key={i} className="flex gap-3">
                      <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center bg-gradient-to-br from-indigo-500/30 to-cyan-500/20 border border-indigo-500/30 text-lg">
                        🎤
                      </div>
                      <div className="flex-1">
                        <div className="text-[11px] text-cyan-300 mb-1 uppercase tracking-wider font-semibold">
                          Question · Round {Math.min(round + (i > 0 ? 0 : 0), 5)}
                        </div>
                        <div className="glass-deep rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-200 leading-relaxed">
                          {msg.content}
                        </div>
                        {msg.tips && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {msg.tips.map((t, j) => (
                              <span key={j} className="skill-chip !text-[11px]">{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                }
                return (
                  <div key={i} className="flex gap-3">
                    <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center bg-gradient-to-br from-emerald-500/30 to-teal-500/20 border border-emerald-500/30 text-lg">
                      {typeof msg.score === 'number' && msg.score >= 70 ? '🎉' : '🧑‍🏫'}
                    </div>
                    <div className="flex-1">
                      <div className="text-[11px] text-emerald-300 mb-1 uppercase tracking-wider font-semibold">
                        Coach feedback {typeof msg.score === 'number' && `· ${msg.score}/100`}
                      </div>
                      <div className="glass-deep rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-200 leading-relaxed">
                        {msg.content}
                      </div>
                      {msg.tips && msg.tips.length > 0 && (
                        <ul className="mt-2 space-y-1 text-xs text-slate-400">
                          {msg.tips.map((t, j) => (
                            <li key={j} className="flex gap-2">
                              <span className="text-cyan-400 shrink-0">→</span>
                              {t}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )
              })}

              {loading && (
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center bg-gradient-to-br from-indigo-500/30 to-cyan-500/20 border border-indigo-500/30 text-lg">
                    🎤
                  </div>
                  <div className="flex items-center gap-1.5 glass-deep rounded-2xl px-4 py-3">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce"
                        style={{ animationDelay: `${d * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form
              className="flex gap-3 mt-4"
              onSubmit={(e) => {
                e.preventDefault()
                answer()
              }}
            >
              <input
                className="volt-input flex-1"
                placeholder={mode === 'salary' ? 'State your target role and salary / offer…' : 'Type your answer here…'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button type="submit" className="btn-volt !px-6" disabled={loading || !input.trim()}>
                {loading ? '…' : 'Submit'}
              </button>
            </form>
          </AgentPanel>
        </div>
      )}
    </div>
  )
}
