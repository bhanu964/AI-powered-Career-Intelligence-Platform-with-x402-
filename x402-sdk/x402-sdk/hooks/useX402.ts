import { useContext } from 'react'
import { X402Context } from '../components/X402Provider'
import { X402ContextType } from '../types'

/**
 * React Hook to access x402 payment context & wallet state
 */
export function useX402(): X402ContextType {
  const context = useContext(X402Context)
  if (!context) {
    throw new Error('useX402 must be used within an <X402Provider>')
  }
  return context
}
