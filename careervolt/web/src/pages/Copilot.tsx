import { useWallet } from '@txnlab/use-wallet-react'
import { useEffect, useRef, useState } from 'react'
import { callAgent } from '../utils/api'
import { extractTextFromFile } from '../utils/resumeFile'
import { SAMPLE_JD, SAMPLE_RESUME } from '../utils/samples'
import type { CopilotResult } from '../utils/types'

interface Message {
  role: 'user' | 'agent'
  content: string
  topic?: string
  confidence?: number
}

export default function Copilot() {
  const { activeAddress, signTransactions } = useWallet()
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'agent',
      content:
        "Hi, I'm Copilot 🤖 — your career coach. Ask me what to learn, how to prepare for interviews, what salary to negotiate, or paste a JD + resume and ask for a match plan.",
    },
  ])
  const [input, setInput] = useState('')
  const [jd, setJd] = useState('')
  const [resume, setResume] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showContext, setShowContext] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const ask = async (question: string) => {
    const q = question.trim()
    if (!q || loading) return
    setInput('')
    setError('')
    setMessages((prev) => [...prev, { role: 'user', content: q }])
    setLoading(true)
    try {
      const wallet = activeAddress ? { address: activeAddress, signTransactions } : null
      const data = (await callAgent(
        '/api/copilot',
        {
          question: q,
          jd: jd.trim() || undefined,
          resume: resume.trim() || undefined,
        },
        wallet,
      )) as CopilotResult
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          content: data.answer.join('\n'),
          topic: data.topic,
          confidence: data.confidence,
        },
      ])
      setShowContext(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Copilot failed to respond')
      setMessages((prev) => [...prev, { role: 'agent', content: `⚠️ ${err instanceof Error ? err.message : 'Something went wrong'}` }])
    } finally {
      setLoading(false)
    }
  }

  const followUp = (q: string) => ask(q)

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <div className="text-center mb-10">
        <div className="section-label mb-2">Copilot Agent</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white">
          Ask Copilot <span className="gradient-text">what to learn</span>
        </h1>
        <p className="text-slate-400 mt-3 max-w-xl mx-auto">
          Career advice powered by 5 agents. Ask anything, or attach a JD + resume for context-aware answers.
        </p>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Context panel */}
        <aside className="glass p-5 h-fit lg:sticky lg:top-24">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-slate-100">🧰 Context</h3>
            <button className="text-xs text-cyan-300 hover:text-cyan-200" onClick={() => setShowContext(!showContext)}>
              {showContext ? 'Hide' : 'Edit'}
            </button>
          </div>
          <div className="space-y-2 text-xs text-slate-400">
            <div className="glass-deep rounded-lg p-3">
              <div className="text-slate-500">Attached JD</div>
              <div className={jd ? 'text-emerald-300' : 'text-slate-500'}>
                {jd ? `${jd.split('\n')[0].slice(0, 40)}…` : 'none'}
              </div>
            </div>
            <div className="glass-deep rounded-lg p-3">
              <div className="text-slate-500">Attached Resume</div>
              <div className={resume ? 'text-emerald-300' : 'text-slate-500'}>
                {resume ? resume.split('\n')[0].slice(0, 40) : 'none'}
              </div>
            </div>
            <button className="text-xs text-cyan-300 hover:text-cyan-200" onClick={() => setShowContext(!showContext)}>
              {showContext ? 'Hide' : 'Attach context'}
            </button>
          </div>

          {showContext && (
            <div className="space-y-3 mt-4">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-slate-400">Job Description</label>
                  <button className="text-[11px] text-cyan-300" onClick={() => setJd(SAMPLE_JD)}>
                    Sample
                  </button>
                </div>
                <textarea className="volt-textarea !min-h-[80px]" value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste JD…" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-slate-400">Resume</label>
                  <div className="flex gap-2">
                    <label className="text-[11px] text-cyan-300 cursor-pointer hover:text-cyan-200">
                      Upload
                      <input
                        type="file"
                        accept=".txt,.md,.pdf,.docx"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          e.target.value = ''
                          if (!file) return
                          try {
                            setResume(await extractTextFromFile(file))
                          } catch (err) {
                            setError(err instanceof Error ? err.message : 'Failed to read file')
                          }
                        }}
                      />
                    </label>
                    <button className="text-[11px] text-cyan-300" onClick={() => setResume(SAMPLE_RESUME)}>
                      Sample
                    </button>
                  </div>
                </div>
                <textarea className="volt-textarea !min-h-[80px]" value={resume} onChange={(e) => setResume(e.target.value)} placeholder="Paste resume…" />
              </div>
            </div>
          )}
        </aside>

        {/* Chat */}
        <div className="glass p-5 flex flex-col">
          <div className="space-y-4 min-h-[420px] max-h-[600px] overflow-y-auto pr-2">
            {messages.map((msg, i) =>
              msg.role === 'user' ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl px-4 py-3 text-sm bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/20">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex gap-3">
                  <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center bg-gradient-to-br from-cyan-500/30 to-teal-500/20 border border-cyan-500/30 text-lg">
                    🤖
                  </div>
                  <div className="flex-1">
                    {msg.topic && (
                      <div className="text-[11px] text-cyan-300 mb-1 uppercase tracking-wider font-semibold">
                        {msg.topic}
                      </div>
                    )}
                    <div className="glass-deep rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                      {msg.content}
                    </div>
                  </div>
                </div>
              ),
            )}
            {loading && (
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center bg-gradient-to-br from-cyan-500/30 to-teal-500/20 border border-cyan-500/30 text-lg">
                  🤖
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

          {/* Quick follow-ups */}
          <div className="flex gap-2 overflow-x-auto py-3">
            {['What should I learn?', 'How do I prep for interviews?', 'What salary can I expect?', 'Which role fits me best?', 'Review my resume'].map((q) => (
              <button
                key={q}
                onClick={() => followUp(q)}
                className="skill-chip shrink-0 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {error && <div className="text-xs text-rose-300 mb-2">{error}</div>}

          <form
            className="flex gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              ask(input)
            }}
          >
            <input
              className="volt-input flex-1"
              placeholder="Ask Copilot anything about your career…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" className="btn-volt !px-5" disabled={loading || !input.trim()}>
              {loading ? '…' : 'Send →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
