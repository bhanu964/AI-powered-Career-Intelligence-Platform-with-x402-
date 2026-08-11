import React, { createContext, useState, useMemo, ReactNode } from 'react'
import { WalletProvider, useWallet } from '@txnlab/use-wallet-react'
import { SnackbarProvider } from 'notistack'
import { getX402Config } from '../config'
import { createX402Fetch, withTimeout } from '../payment'
import { X402Config, X402ContextType, X402PayOptions, X402PaymentResult } from '../types'
import { createDefaultWalletManager } from '../wallet'

export const X402Context = createContext<X402ContextType | null>(null)

interface X402InnerProviderProps {
  children: ReactNode
  config: X402Config
  onOpenWalletModal?: () => void
}

const X402InnerProvider: React.FC<X402InnerProviderProps> = ({ children, config, onOpenWalletModal }) => {
  const { activeAddress, signTransactions, activeWallet } = useWallet()
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const isConnected = !!activeAddress

  const connect = () => {
    if (onOpenWalletModal) {
      onOpenWalletModal()
    }
  }

  const disconnect = () => {
    if (activeWallet) {
      activeWallet.disconnect()
    }
  }

  const pay = async <T = any>(options: X402PayOptions): Promise<X402PaymentResult<T>> => {
    if (!activeAddress || !signTransactions) {
      const err = 'Wallet not connected or does not support signing. Please connect your wallet first.'
      setError(err)
      return { success: false, error: err }
    }

    setLoading(true)
    setError(null)

    try {
      const walletSigner = {
        address: activeAddress,
        signTransactions: signTransactions,
      }

      const targetUrl = options.endpoint.startsWith('http')
        ? options.endpoint
        : `${config.apiUrl.replace(/\/+$/, '')}/${options.endpoint.replace(/^\/+/, '')}`

      const fetchFn = await createX402Fetch(walletSigner, config.network as `${string}:${string}`)

      const execution = (async () => {
        const response = await fetchFn(targetUrl, {
          method: options.method || 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
          },
          body: options.body ? JSON.stringify(options.body) : undefined,
        })

        if (!response.ok) {
          const errText = await response.text()
          let parsedReason = errText
          try {
            const parsed = JSON.parse(errText)
            parsedReason = parsed.reason || parsed.error || parsed.message || errText
          } catch {}

          if (response.status === 402) {
            throw new Error(`Payment verification failed (HTTP 402): ${parsedReason}`)
          }
          throw new Error(`HTTP ${response.status}: ${parsedReason}`)
        }

        const data: T = await response.json()
        return data
      })()

      const data = await withTimeout(execution, options.timeoutMs || 45000, 'Wallet payment timed out after 45s.')
      setLoading(false)
      return { success: true, data }
    } catch (err: any) {
      const errMsg = err?.message || 'x402 Payment failed'
      console.error('[x402-sdk] Payment error:', err)
      setError(errMsg)
      setLoading(false)
      return { success: false, error: errMsg }
    }
  }

  const x402FetchWrapper = async (url: string, init?: RequestInit): Promise<Response> => {
    if (!activeAddress || !signTransactions) {
      return fetch(url, init)
    }
    const walletSigner = { address: activeAddress, signTransactions }
    const customFetch = await createX402Fetch(walletSigner, config.network as `${string}:${string}`)
    return customFetch(url, init)
  }

  const contextValue: X402ContextType = useMemo(
    () => ({
      config,
      activeAddress: activeAddress || null,
      isConnected,
      pay,
      x402Fetch: x402FetchWrapper,
      connect,
      disconnect,
      loading,
      error,
    }),
    [config, activeAddress, isConnected, loading, error]
  )

  return <X402Context.Provider value={contextValue}>{children}</X402Context.Provider>
}

interface X402ProviderProps {
  children: ReactNode
  config?: Partial<X402Config>
  onOpenWalletModal?: () => void
}

export const X402Provider: React.FC<X402ProviderProps> = ({ children, config: customConfig, onOpenWalletModal }) => {
  const mergedConfig = useMemo(() => getX402Config(customConfig), [customConfig])
  const walletManager = useMemo(() => createDefaultWalletManager(), [])

  return (
    <SnackbarProvider maxSnack={3}>
      <WalletProvider manager={walletManager}>
        <X402InnerProvider config={mergedConfig} onOpenWalletModal={onOpenWalletModal}>
          {children}
        </X402InnerProvider>
      </WalletProvider>
    </SnackbarProvider>
  )
}
