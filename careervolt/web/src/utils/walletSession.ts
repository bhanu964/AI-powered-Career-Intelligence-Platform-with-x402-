import { WalletId, type WalletManager } from '@txnlab/use-wallet-react'

let manager: WalletManager | null = null

export function registerWalletManager(m: WalletManager) {
  manager = m
}

export function getWalletManager(): WalletManager | null {
  return manager
}

/**
 * Re-establishes a stale Pera wallet session.
 *
 * After a page reload / hot-reload the WalletConnect connector inside
 * `@perawallet/connect` can be null while `use-wallet` still reports the wallet
 * as connected (it restores accounts from its own localStorage). Calling
 * `resumeSession()` on the underlying Pera wallet re-creates the WalletConnect
 * connector from the persisted session silently — no user prompt.
 *
 * Returns true when the session is usable again.
 */
export async function repairPeraSession(): Promise<boolean> {
  if (!manager) return false
  const pera = manager.getWallet(WalletId.PERA)
  if (!pera || !pera.isConnected) return false
  try {
    await pera.resumeSession()
    return true
  } catch {
    return false
  }
}
