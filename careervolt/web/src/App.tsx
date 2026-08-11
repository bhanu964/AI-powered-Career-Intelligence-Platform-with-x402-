import { SupportedWallet, WalletId, WalletManager, WalletProvider } from '@txnlab/use-wallet-react'
import { SnackbarProvider } from 'notistack'
import { useState } from 'react'
import ConnectWallet from './components/ConnectWallet'
import Navbar, { NavItem } from './components/Navbar'
import { useTheme } from './hooks/useTheme'
import { registerWalletManager } from './utils/walletSession'
import Copilot from './pages/Copilot'
import Interview from './pages/Interview'
import JdMatcher from './pages/JdMatcher'
import JobMap from './pages/JobMap'
import Landing from './pages/Landing'
import ResumeAnalyzer from './pages/ResumeAnalyzer'
import Roadmap from './pages/Roadmap'
import { getAlgodConfigFromViteEnvironment, getKmdConfigFromViteEnvironment } from './utils/network/getAlgoClientConfigs'

const NAV_ITEMS: NavItem[] = [
  { id: 'landing', label: 'Home', icon: '🏠' },
  { id: 'jd-matcher', label: 'JD Matcher', icon: '🎯' },
  { id: 'resume', label: 'Resume Analyzer', icon: '📄' },
  { id: 'interview', label: 'Mock Interview', icon: '🎤' },
  { id: 'roadmap', label: 'Roadmap', icon: '🧭' },
  { id: 'job-map', label: 'Job Map', icon: '🗺️' },
  { id: 'copilot', label: 'Copilot', icon: '🤖' },
]

type PageId = (typeof NAV_ITEMS)[number]['id']

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('landing')
  const [walletOpen, setWalletOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const algodConfig = getAlgodConfigFromViteEnvironment()

  let supportedWallets: SupportedWallet[]
  if (algodConfig.network === 'localnet') {
    const kmdConfig = getKmdConfigFromViteEnvironment()
    supportedWallets = [
      {
        id: WalletId.KMD,
        options: {
          baseServer: kmdConfig.server,
          token: String(kmdConfig.token),
          port: String(kmdConfig.port),
        },
      },
    ]
  } else {
    supportedWallets = [
      { id: WalletId.DEFLY },
      { id: WalletId.PERA },
      { id: WalletId.EXODUS },
      { id: WalletId.LUTE },
    ]
  }

  const [walletManager] = useState(() => {
    const manager = new WalletManager({
      wallets: supportedWallets,
      defaultNetwork: algodConfig.network,
      networks: {
        [algodConfig.network]: {
          algod: {
            baseServer: algodConfig.server,
            port: algodConfig.port,
            token: String(algodConfig.token),
          },
        },
      },
      options: { resetNetwork: true },
    })
    registerWalletManager(manager)
    return manager
  })

  const navigate = (id: string) => {
    setActivePage(id as PageId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <SnackbarProvider maxSnack={3}>
      <WalletProvider manager={walletManager}>
        <div className="min-h-screen flex flex-col">
          <Navbar items={NAV_ITEMS} active={activePage} onNavigate={navigate} onOpenWallet={() => setWalletOpen(true)} theme={theme} onToggleTheme={toggle} />

          <div className="flex-1">
            {activePage === 'landing' && <Landing onNavigate={navigate} items={NAV_ITEMS} />}
            {activePage === 'jd-matcher' && <JdMatcher />}
            {activePage === 'resume' && <ResumeAnalyzer />}
            {activePage === 'interview' && <Interview />}
            {activePage === 'roadmap' && <Roadmap />}
            {activePage === 'job-map' && <JobMap />}
            {activePage === 'copilot' && <Copilot />}
          </div>

          <footer className="border-t border-white/5 py-8 mt-10">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center font-display font-bold text-white text-xs">
                  CV
                </div>
                <span className="font-display font-semibold text-white text-sm">CareerVolt</span>
                <span className="text-xs text-slate-500">· AI career intelligence</span>
              </div>
              <div className="text-xs text-slate-500 text-center md:text-right">
                Multi-agent engine built on the <a className="text-cyan-400 hover:underline" href="https://x402.money" target="_blank" rel="noopener noreferrer">x402 payment protocol</a> · Algorand TestNet
                <br />
                Architecture from the x402 hackathon starter kit (MIT)
              </div>
            </div>
          </footer>

          <ConnectWallet openModal={walletOpen} closeModal={() => setWalletOpen(false)} />
        </div>
      </WalletProvider>
    </SnackbarProvider>
  )
}
