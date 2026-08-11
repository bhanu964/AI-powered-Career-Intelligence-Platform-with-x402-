import { useWallet } from '@txnlab/use-wallet-react'
import type { Theme } from '../hooks/useTheme'
import ThemeToggle from './ThemeToggle'

export interface NavItem {
  id: string
  label: string
  icon: string
}

interface NavbarProps {
  items: NavItem[]
  active: string
  onNavigate: (id: string) => void
  onOpenWallet: () => void
  theme: Theme
  onToggleTheme: () => void
}

export default function Navbar({ items, active, onNavigate, onOpenWallet, theme, onToggleTheme }: NavbarProps) {
  const { activeAddress } = useWallet()

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-night-950/70 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          <button onClick={() => onNavigate('landing')} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center font-display font-bold text-white text-sm shadow-lg shadow-indigo-500/40">
              CV
            </div>
            <span className="font-display font-bold text-xl text-white tracking-tight">
              Career<span className="gradient-text">Volt</span>
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-1.5">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all ${
                  active === item.id
                    ? 'text-white bg-indigo-500/20 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className="mr-1">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle theme={theme} toggle={onToggleTheme} />
            <button
              onClick={onOpenWallet}
              className={`hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-medium border transition-all ${
                activeAddress
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${activeAddress ? 'bg-emerald-400' : 'bg-indigo-400 animate-pulse'}`} />
              {activeAddress ? `${activeAddress.slice(0, 6)}...${activeAddress.slice(-4)}` : 'Connect Wallet'}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="md:hidden flex items-center gap-1 overflow-x-auto pb-3 -mx-1 px-1">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                active === item.id ? 'text-white bg-indigo-500/20 border border-indigo-500/30' : 'text-slate-400 border border-transparent'
              }`}
            >
              <span className="mr-1">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}
