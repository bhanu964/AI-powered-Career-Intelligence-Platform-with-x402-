import type { Theme } from '../hooks/useTheme'

interface ThemeToggleProps {
  theme: Theme
  toggle: () => void
}

export default function ThemeToggle({ theme, toggle }: ThemeToggleProps) {
  return (
    <button
      onClick={toggle}
      aria-label="Toggle color theme"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="w-9 h-9 rounded-lg flex items-center justify-center text-base border transition-all duration-300 hover:scale-105 bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-indigo-500/50"
    >
      {theme === 'dark' ? '🌙' : '☀️'}
    </button>
  )
}
