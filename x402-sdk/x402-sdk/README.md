# @bhanu/x402-sdk ⚡

> **Portable, zero-lock-in x402 HTTP Payment Protocol SDK** for React & Vite applications on Algorand.

Easily monetize any API endpoint with **pay-per-call micropayments in USDC** using Algorand TestNet and the HTTP `402 Payment Required` protocol.

---

## 🚀 Features

- 🔌 **Zero App Dependencies**: Completely portable — copy `x402-sdk/` into any React + Vite codebase or publish as an npm package.
- 💼 **Multi-Wallet Support**: Out-of-the-box integration for Pera Wallet, Defly, Exodus, and Lute via `@txnlab/use-wallet-react`.
- ⚡ **Automated 402 Flow**: Intercepts `402 Payment Required` challenges, prompts wallet transaction signatures, attaches `Payment-Signature` headers, and retries original requests seamlessly.
- 🎯 **Simple React Hooks & Components**: `X402Provider`, `useX402()`, `x402Fetch()`, `<WalletButton />`, and `<PayButton />`.

---

## 📦 Quick Usage Example

### 1. Wrap your app in `main.tsx`

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { X402Provider } from './x402-sdk'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <X402Provider>
      <App />
    </X402Provider>
  </React.StrictMode>
)
```

### 2. Connect Wallet & Pay in any Page

```tsx
import { useX402, WalletButton, PayButton } from './x402-sdk'

export default function CareerVaultPage() {
  const { pay } = useX402()

  const handleCareerAnalysis = async () => {
    const response = await pay({
      endpoint: '/career-analysis',
      method: 'POST',
      body: { resumeText: 'Senior Engineer experience...' },
    })

    if (response.success) {
      console.log('Result received after $0.01 USDC payment:', response.data)
    }
  }

  return (
    <div>
      <WalletButton />
      <button onClick={handleCareerAnalysis}>Analyze Resume ($0.01 USDC)</button>

      {/* Or use the built-in PayButton */}
      <PayButton
        endpoint="/career-analysis"
        body={{ resumeText: '...' }}
        onSuccess={(data) => console.log('Data:', data)}
      />
    </div>
  )
}
```

---

## ⚙️ Environment Variables

Add to your project `.env`:

```env
VITE_X402_NETWORK=algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDexi9/cOUJOiI=
VITE_X402_RECEIVER=MUM3WPFNSBOGXAQ2XBMGZHGASSWX5TNR7HMU7PNDTSJZ4TPYTLJS7ECN2Y
VITE_X402_ASSET_ID=10458941
VITE_X402_API_URL=http://localhost:4021
VITE_FACILITATOR_URL=https://facilitator.goplausible.xyz
```
