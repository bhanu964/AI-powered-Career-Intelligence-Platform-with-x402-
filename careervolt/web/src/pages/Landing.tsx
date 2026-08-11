import type { NavItem } from '../components/Navbar'

interface LandingProps {
  onNavigate: (id: string) => void
  items: NavItem[]
}

const AGENTS = [
  { icon: '🎯', name: 'JD Matcher Agent', role: 'Compares your resume against any job description', color: 'from-indigo-500/30 to-cyan-500/20 border-indigo-500/30' },
  { icon: '📄', name: 'Resume Analyzer Agent', role: 'ATS scorecard, skill extraction and fixable gaps', color: 'from-violet-500/30 to-fuchsia-500/20 border-violet-500/30' },
  { icon: '🎤', name: 'Interview & Salary Agent', role: 'Live mock interviews and salary negotiation drills', color: 'from-rose-500/30 to-pink-500/20 border-rose-500/30' },
  { icon: '🧭', name: 'Roadmap Agent', role: 'Personalized career roadmap with weekly milestones', color: 'from-cyan-500/30 to-teal-500/20 border-cyan-500/30' },
  { icon: '🗺️', name: 'Job Market Agent', role: 'Maps your skills to in-demand roles and live jobs', color: 'from-emerald-500/30 to-teal-500/20 border-emerald-500/30' },
  { icon: '🤖', name: 'Copilot Agent', role: 'Ask anything — what to learn, salary, interviews', color: 'from-amber-500/30 to-orange-500/20 border-amber-500/30' },
]

export default function Landing({ onNavigate, items }: LandingProps) {
  return (
    <div className="relative">
      {/* Animated background */}
      <div className="absolute inset-0 hero-grid pointer-events-none" />
      <div className="glow-blob w-96 h-96 -top-20 -left-20 bg-indigo-600" />
      <div className="glow-blob w-[30rem] h-[30rem] top-40 right-0 bg-cyan-500" style={{ animationDelay: '-4s' }} />
      <div className="glow-blob w-80 h-80 bottom-0 left-1/3 bg-fuchsia-600" style={{ animationDelay: '-7s' }} />

      <main className="relative max-w-7xl mx-auto px-4 md:px-6">
        {/* Hero */}
        <section className="pt-16 md:pt-24 pb-14 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 mb-6">
            <span className="agent-badge !px-2">multi-agent AI</span>
            Built on the x402 payment protocol · Algorand TestNet
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.05] text-white tracking-tight">
            Your Career,
            <br />
            <span className="gradient-text">Analyzed by AI Agents</span>
          </h1>

          <p className="max-w-2xl mx-auto mt-6 text-lg text-slate-400">
            Paste any job description to instantly see how close you are — and exactly what to learn to reach
            <span className="text-cyan-300 font-semibold"> 80%+</span>. Career analysis, roadmaps and job mapping in one place.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
            <button className="btn-volt text-base" onClick={() => onNavigate('jd-matcher')}>
              🎯 Match My Resume to a JD
            </button>
            <button className="btn-ghost-volt text-base" onClick={() => onNavigate('interview')}>
              🎤 Practice a Mock Interview
            </button>
            <button className="btn-ghost-volt text-base" onClick={() => onNavigate('copilot')}>
              🤖 Ask Copilot What to Learn
            </button>
          </div>

          {/* Terminal mock */}
          <div className="mockup-terminal max-w-2xl mx-auto mt-14 text-left animate-float">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="ml-3 text-xs text-slate-500 font-mono">careervolt — multi-agent pipeline</span>
            </div>
            <div className="p-5 font-mono text-sm space-y-2 text-slate-300">
              <p><span className="text-slate-500">$</span> paste <span className="text-cyan-300">job_description.txt</span> --resume <span className="text-cyan-300">resume.pdf</span></p>
              <p><span className="text-emerald-400">▸ Extractor Agent</span> <span className="text-slate-500">→ 11 skills · Full Stack Developer · 5yrs</span></p>
              <p><span className="text-emerald-400">▸ Matcher Agent</span> <span className="text-slate-500">→ 6/11 matched · coverage 55%</span></p>
              <p><span className="text-emerald-400">▸ Roadmap Agent</span> <span className="text-slate-500">→ 4 phases · 30 weeks · focus: AWS, Kubernetes</span></p>
              <p><span className="text-indigo-400">▸ Score: 58%</span> <span className="text-slate-500">→ target 80%: learn GraphQL, Kubernetes, AWS, Redis, System Design</span></p>
              <p><span className="text-emerald-400">▸ Interview Agent</span> <span className="text-slate-500">→ mock round 1 · scored 72/100</span></p>
              <p className="text-cyan-300">✓ 6 agents · 0 wait · payment-verified on-chain</p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 py-10">
          {[
            ['6', 'AI Agents'],
            ['120+', 'Skills tracked'],
            ['12', 'Career roles'],
            ['30+', 'Learning resources'],
          ].map(([value, label]) => (
            <div key={label} className="glass p-6 text-center">
              <div className="font-display text-3xl md:text-4xl font-bold gradient-text">{value}</div>
              <div className="text-sm text-slate-400 mt-1">{label}</div>
            </div>
          ))}
        </section>

        {/* Features */}
        <section id="features" className="py-10">
          <div className="text-center mb-10">
            <div className="section-label mb-2">Capabilities</div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white">One platform. Six agents.</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items
              .filter((i) => i.id !== 'landing')
              .map((item, idx) => {
                const agent = AGENTS[idx]
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`glass p-6 text-left cursor-pointer rounded-2xl bg-gradient-to-br ${agent?.color}`}
                  >
                    <div className="text-3xl mb-4">{agent?.icon}</div>
                    <div className="font-display font-semibold text-white mb-1">{item.label}</div>
                    <div className="text-sm text-slate-400">{agent?.role}</div>
                    <div className="mt-4 text-xs text-cyan-300 font-semibold">Open →</div>
                  </button>
                )
              })}
          </div>
        </section>

        {/* How it works */}
        <section className="py-10 pb-20">
          <div className="text-center mb-10">
            <div className="section-label mb-2">The Pipeline</div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white">How CareerVolt works</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { step: '01', title: 'Paste your inputs', desc: 'Drop in a job description and your resume — or just a role title.' },
              { step: '02', title: 'Agents analyze in parallel', desc: 'Extractor, Matcher, Roadmap, Market and Copilot agents run against the knowledge base.' },
              { step: '03', title: 'Get an action plan', desc: 'Match score, skill gaps, learning resources, roadmap and job matches — instantly.' },
            ].map((item) => (
              <div key={item.step} className="glass p-6 relative overflow-hidden">
                <div className="font-display text-5xl font-bold text-white/5 absolute -top-2 right-4">{item.step}</div>
                <div className="font-display font-semibold text-cyan-300 text-sm mb-2">Step {item.step}</div>
                <h3 className="font-display font-semibold text-white text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
