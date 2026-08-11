import { x402Client, wrapFetchWithPayment } from '@x402-avm/fetch'
import { ALGORAND_TESTNET_CAIP2 } from '@x402-avm/avm'
import type { ClientAvmSigner } from '@x402-avm/avm'
import { ExactAvmScheme } from '@x402-avm/avm/exact/client'
import { WalletSigner } from './types'

/**
 * Creates a fetch wrapper that automatically intercepts 402 responses and executes x402 payment flow
 */
export async function createX402Fetch(walletSigner: WalletSigner, networkCaip2: `${string}:${string}` = ALGORAND_TESTNET_CAIP2) {
  const client = new x402Client()
  let originalTxns: Uint8Array[] = []

  const x402Signer: ClientAvmSigner = {
    address: walletSigner.address,
    signTransactions: async (txns: Uint8Array[]) => {
      try {
        originalTxns = txns
        const walletResult = await walletSigner.signTransactions(txns)

        if (Array.isArray(walletResult)) {
          return walletResult.map((item: any, i: number) => {
            if (item === null || item === undefined) {
              return originalTxns[i]
            }
            if (item instanceof Uint8Array) {
              return item
            }
            if (typeof item === 'string') {
              const binaryString = atob(item)
              const bytes = new Uint8Array(binaryString.length)
              for (let j = 0; j < binaryString.length; j++) {
                bytes[j] = binaryString.charCodeAt(j)
              }
              return bytes
            }
            return originalTxns[i]
          })
        }
        return walletResult
      } catch (error) {
        console.error('[x402-sdk] signTransactions error:', error)
        throw error
      }
    },
  }

  client.register(networkCaip2 as `${string}:${string}`, new ExactAvmScheme(x402Signer))
  return wrapFetchWithPayment(fetch, client)
}

/**
 * Timeout promise wrapper
 */
export function withTimeout<T>(promise: Promise<T>, timeoutMs: number = 45000, errorMessage: string = 'x402 Payment operation timed out'): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(errorMessage))
    }, timeoutMs)

    promise
      .then((res) => {
        clearTimeout(timer)
        resolve(res)
      })
      .catch((err) => {
        clearTimeout(timer)
        reject(err)
      })
  })
}
