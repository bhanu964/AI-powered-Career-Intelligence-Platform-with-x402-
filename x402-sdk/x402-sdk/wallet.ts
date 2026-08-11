import { SupportedWallet, WalletId, WalletManager } from '@txnlab/use-wallet-react'

export function createDefaultWalletManager(network: string = 'testnet'): WalletManager {
  const supportedWallets: SupportedWallet[] = [
    { id: WalletId.DEFLY },
    { id: WalletId.PERA },
    { id: WalletId.EXODUS },
    { id: WalletId.LUTE },
  ]

  return new WalletManager({
    wallets: supportedWallets,
    defaultNetwork: network,
    networks: {
      [network]: {
        algod: {
          baseServer: 'https://testnet-api.algonode.cloud',
          port: '',
          token: '',
        },
      },
    },
    options: {
      resetNetwork: true,
    },
  })
}
