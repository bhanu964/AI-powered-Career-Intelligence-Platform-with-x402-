import { X402Config } from './types'

export const DEFAULT_X402_CONFIG: X402Config = {
  network: 'algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDexi9/cOUJOiI=',
  receiverAddress: 'MUM3WPFNSBOGXAQ2XBMGZHGASSWX5TNR7HMU7PNDTSJZ4TPYTLJS7ECN2Y',
  assetId: '10458941',
  apiUrl: 'http://localhost:4021',
  facilitatorUrl: 'https://facilitator.goplausible.xyz',
}

/**
 * Loads configuration from environment variables (VITE_X402_*) with fallbacks
 */
export function getX402Config(overrideConfig?: Partial<X402Config>): X402Config {
  const meta = import.meta as any
  const env: Record<string, any> = (typeof meta !== 'undefined' && meta.env) ? meta.env : {}

  return {
    network: overrideConfig?.network || env.VITE_X402_NETWORK || DEFAULT_X402_CONFIG.network,
    receiverAddress: overrideConfig?.receiverAddress || env.VITE_X402_RECEIVER || DEFAULT_X402_CONFIG.receiverAddress,
    assetId: overrideConfig?.assetId || env.VITE_X402_ASSET_ID || DEFAULT_X402_CONFIG.assetId,
    apiUrl: overrideConfig?.apiUrl || env.VITE_X402_API_URL || env.VITE_API_BASE_URL || DEFAULT_X402_CONFIG.apiUrl,
    facilitatorUrl: overrideConfig?.facilitatorUrl || env.VITE_FACILITATOR_URL || DEFAULT_X402_CONFIG.facilitatorUrl,
  }
}
