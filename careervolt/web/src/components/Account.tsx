import { useWallet } from '@txnlab/use-wallet-react'

export default function Account() {
  const { activeAddress } = useWallet()
  if (!activeAddress) return null
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
      <span className="w-2 h-2 rounded-full bg-emerald-400" />
      {activeAddress.slice(0, 6)}...{activeAddress.slice(-4)}
    </div>
  )
}
