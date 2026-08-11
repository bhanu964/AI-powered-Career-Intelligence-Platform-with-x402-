import React, { useState } from 'react'
import { useWallet } from '@txnlab/use-wallet-react'
import { WalletButtonProps } from '../types'

export const WalletButton: React.FC<WalletButtonProps> = ({
  className = '',
  connectedLabel,
  disconnectedLabel = '🔗 Connect Algorand Wallet',
}) => {
  const { activeAddress, wallets, activeWallet } = useWallet()
  const [modalOpen, setModalOpen] = useState(false)

  const defaultConnected = activeAddress
    ? `Connected (${activeAddress.slice(0, 6)}...${activeAddress.slice(-4)})`
    : ''

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (activeAddress && activeWallet) {
            activeWallet.disconnect()
          } else {
            setModalOpen(true)
          }
        }}
        className={
          className ||
          `px-4 py-2 rounded-xl font-bold text-sm transition shadow ${
            activeAddress
              ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30'
              : 'bg-indigo-600 text-white hover:bg-indigo-500'
          }`
        }
      >
        {activeAddress ? connectedLabel || defaultConnected : disconnectedLabel}
      </button>

      {/* Wallet Selector Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full text-slate-100 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="font-extrabold text-lg text-white">Connect Algorand Wallet</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2">
              {wallets?.map((wallet: any) => (
                <button
                  key={wallet.id}
                  type="button"
                  onClick={async () => {
                    await wallet.connect()
                    setModalOpen(false)
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 transition text-left font-semibold text-sm"
                >
                  <div className="flex items-center gap-3">
                    {wallet.metadata?.icon && (
                      <img src={wallet.metadata.icon} alt={wallet.metadata.name} className="w-6 h-6 rounded" />
                    )}
                    <span>{wallet.metadata?.name || wallet.id}</span>
                  </div>
                  <span className="text-xs text-indigo-400">Connect →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
