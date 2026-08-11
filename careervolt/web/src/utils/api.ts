import { x402Client, wrapFetchWithPayment } from '@x402-avm/fetch'
import { ALGORAND_TESTNET_CAIP2 } from '@x402-avm/avm'
import type { ClientAvmSigner } from '@x402-avm/avm'
import { ExactAvmScheme } from '@x402-avm/avm/exact/client'
import { repairPeraSession } from './walletSession'

let cachedFetchers = new Map<string, Promise<(input: string, init?: RequestInit) => Promise<Response>>>()

function toBytes(input: unknown): Uint8Array {
  if (input instanceof Uint8Array) return input
  if (typeof input === 'string') {
    const binaryString = atob(input)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i)
    return bytes
  }
  throw new Error('Unsupported transaction format from wallet')
}

/**
 * Creates an x402-aware fetch that auto-handles 402 payment challenges.
 * Reused from the x402 hackathon starter kit (MIT) — see x402-Project repo.
 */
export async function createX402Fetch(walletSigner: {
  address: string
  signTransactions: (txns: Uint8Array[]) => Promise<Array<Uint8Array | null> | Uint8Array[]>
}) {
  const client = new x402Client()
  let originalTxns: Uint8Array[] = []

  const attemptSign = async (txns: Uint8Array[]): Promise<(Uint8Array | null)[]> => {
    originalTxns = txns
    const walletResult = await walletSigner.signTransactions(txns)
    if (!Array.isArray(walletResult)) return walletResult as (Uint8Array | null)[]
    return walletResult.map((item, i) => {
      if (item === null || item === undefined) return originalTxns[i]
      return toBytes(item)
    })
  }

  const x402Signer: ClientAvmSigner = {
    address: walletSigner.address,
    signTransactions: async (txns: Uint8Array[]) => {
      try {
        return await attemptSign(txns)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        if (message.includes('PeraWalletConnect was not initialized correctly')) {
          // WalletConnect connector was dropped (e.g. after reload while use-wallet
          // still reports the wallet connected). Resume the session silently and retry.
          if (await repairPeraSession()) {
            return attemptSign(txns)
          }
        }
        throw error
      }
    },
  }

  client.register(ALGORAND_TESTNET_CAIP2, new ExactAvmScheme(x402Signer))
  return wrapFetchWithPayment(fetch, client)
}

/**
 * Call a CareerVolt agent endpoint.
 * In demo mode the server answers directly; when a wallet is connected it
 * transparently pays via the x402 protocol if the endpoint requires payment.
 */
export async function callAgent(
  endpoint: string,
  body: Record<string, unknown>,
  wallet?: { address: string; signTransactions: any } | null,
): Promise<any> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4021'
  const url = `${apiBaseUrl}${endpoint}`

  let fetcher: typeof fetch
  if (wallet && wallet.address && wallet.signTransactions) {
    if (!cachedFetchers.has(wallet.address)) {
      cachedFetchers.set(wallet.address, createX402Fetch(wallet))
    }
    fetcher = (await cachedFetchers.get(wallet.address)!) as unknown as typeof fetch
  } else {
    fetcher = fetch
  }

  try {
    const response = await fetcher(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      if (response.status === 402) {
        throw new Error(
          'HTTP 402: Payment required. Connect an Algorand wallet (Pera or Defly) and retry — a small USDC testnet fee unlocks this agent.',
        )
      }
      let message = `HTTP ${response.status}`
      try {
        const err = await response.json()
        message = err.error || message
      } catch {
        /* ignore */
      }
      throw new Error(message)
    }

    return response.json()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes('PeraWalletConnect was not initialized correctly')) {
      throw new Error(
        'Your Pera wallet session was lost (page reload or expired session). Disconnect Pera, reconnect, and retry — or use the Pera extension / Defly for a more reliable signing session.',
      )
    }
    throw error
  }
}
