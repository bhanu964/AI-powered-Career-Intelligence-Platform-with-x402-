/**
 * Portable x402 SDK Type Definitions
 */

export interface X402Config {
  network: string
  receiverAddress: string
  assetId: string | number
  apiUrl: string
  facilitatorUrl: string
}

export interface X402PayOptions {
  endpoint: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: any
  timeoutMs?: number
}

export interface X402PaymentResult<T = any> {
  success: boolean
  data?: T
  error?: string
  status?: number
}

export interface X402ContextType {
  config: X402Config
  activeAddress: string | null
  isConnected: boolean
  pay: <T = any>(options: X402PayOptions) => Promise<X402PaymentResult<T>>
  x402Fetch: (url: string, init?: RequestInit) => Promise<Response>
  connect: () => void
  disconnect: () => void
  loading: boolean
  error: string | null
}

export interface WalletSigner {
  address: string
  signTransactions: (txns: Uint8Array[]) => Promise<(Uint8Array | null)[]>
}

export interface PayButtonProps {
  endpoint: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: any
  headers?: Record<string, string>
  label?: string
  loadingLabel?: string
  priceLabel?: string
  className?: string
  onSuccess?: (data: any) => void
  onError?: (error: string) => void
}

export interface WalletButtonProps {
  className?: string
  connectedLabel?: string
  disconnectedLabel?: string
}
