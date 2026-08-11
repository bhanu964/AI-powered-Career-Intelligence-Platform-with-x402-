import { useWallet, Wallet, WalletId } from '@txnlab/use-wallet-react'
import Account from './Account'

interface ConnectWalletProps {
  openModal: boolean
  closeModal: () => void
}

const ConnectWallet = ({ openModal, closeModal }: ConnectWalletProps) => {
  const { wallets, activeAddress } = useWallet()
  const isKmd = (wallet: Wallet) => wallet.id === WalletId.KMD

  return (
    <dialog id="connect_wallet_modal" className={`modal ${openModal ? 'modal-open' : ''}`}>
      <form method="dialog" className="modal-box glass-deep rounded-2xl">
        <h3 className="font-display text-2xl font-bold text-slate-100">Connect wallet</h3>
        <p className="text-sm text-slate-400 mt-1">
          Required only when the server runs in x402 payment mode. Demo mode works without a wallet.
        </p>

        <div className="grid m-2 pt-5">
          {activeAddress && (
            <>
              <Account />
              <div className="divider" />
            </>
          )}

          {!activeAddress &&
            wallets?.map((wallet) => (
              <button
                className="btn btn-ghost justify-start gap-3 m-2 border-slate-600/40 text-slate-200 hover:border-indigo-400 hover:text-white"
                key={`provider-${wallet.id}`}
                onClick={() => wallet.connect()}
              >
                {!isKmd(wallet) && (
                  <img
                    alt={`wallet_icon_${wallet.id}`}
                    src={wallet.metadata.icon}
                    style={{ objectFit: 'contain', width: '28px', height: '28px' }}
                  />
                )}
                <span>{isKmd(wallet) ? 'LocalNet Wallet' : wallet.metadata.name}</span>
              </button>
            ))}
        </div>

        <div className="modal-action">
          <button className="btn btn-ghost text-slate-300" onClick={closeModal}>
            Close
          </button>
          {activeAddress && (
            <button
              className="btn btn-error btn-outline"
              onClick={async () => {
                const activeWallet = wallets?.find((w) => w.isActive)
                if (activeWallet) {
                  await activeWallet.disconnect()
                } else {
                  localStorage.removeItem('@txnlab/use-wallet:v3')
                  window.location.reload()
                }
              }}
            >
              Disconnect
            </button>
          )}
        </div>
      </form>
    </dialog>
  )
}

export default ConnectWallet
