import React from 'react'
import { useX402 } from '../hooks/useX402'
import { PayButtonProps } from '../types'

export const PayButton: React.FC<PayButtonProps> = ({
  endpoint,
  method = 'POST',
  body,
  headers,
  label = 'Pay & Execute Request',
  loadingLabel = 'Processing x402 Payment...',
  priceLabel = '$0.01 USDC',
  className = '',
  onSuccess,
  onError,
}) => {
  const { pay, isConnected, loading } = useX402()

  const handleClick = async () => {
    if (!isConnected) {
      if (onError) onError('Wallet not connected')
      return
    }

    const result = await pay({
      endpoint,
      method,
      body,
      headers,
    })

    if (result.success) {
      if (onSuccess) onSuccess(result.data)
    } else {
      if (onError) onError(result.error || 'Payment failed')
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading || !isConnected}
      className={
        className ||
        `px-6 py-3 rounded-xl font-bold text-sm text-white transition shadow-lg flex items-center justify-center gap-2 ${
          loading || !isConnected
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            : 'bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 border border-emerald-400/30'
        }`
      }
    >
      {loading ? (
        <span>{loadingLabel}</span>
      ) : (
        <>
          <span>{label}</span>
          {priceLabel && (
            <span className="bg-emerald-950 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/40">
              {priceLabel}
            </span>
          )}
        </>
      )}
    </button>
  )
}
