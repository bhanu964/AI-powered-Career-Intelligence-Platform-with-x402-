import { createX402Fetch } from './payment'
import { WalletSigner } from './types'

/**
 * Universal x402Fetch helper.
 * Automatically connects payment headers if status is 402.
 */
export async function x402Fetch(
  url: string,
  init?: RequestInit,
  walletSigner?: WalletSigner
): Promise<Response> {
  if (!walletSigner || !walletSigner.address || !walletSigner.signTransactions) {
    // If no wallet passed, perform standard fetch (server will return 402 challenge if required)
    return fetch(url, init)
  }

  const customFetch = await createX402Fetch(walletSigner)
  return customFetch(url, init)
}
