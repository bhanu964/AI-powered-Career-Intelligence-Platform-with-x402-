# Installation Guide: Copying `x402-sdk/` into Any React + Vite Project

Follow these 6 steps to add x402 payment monetization to **any** React + Vite application (e.g. `CareerVault`, `Weather Demo`, `AI Content Generator`).

---

## Step 1: Copy the `x402-sdk/` folder
Copy the entire `x402-sdk/` directory into your project root or `src/`:

```
my-react-app/
├── src/
│   ├── x402-sdk/          <--- Copy folder here
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── .env
```

---

## Step 2: Install required dependencies
Run `install.sh` inside the SDK folder or execute this single command in your target project root:

```bash
npm install @txnlab/use-wallet-react @perawallet/connect @blockshake/defly-connect lute-connect @x402-avm/avm @x402-avm/fetch @x402-avm/core algosdk notistack
```

---

## Step 3: Add `.env` configuration
Create or update `.env` in your project root:

```env
VITE_X402_NETWORK=algorand:SGO1GKSzyE7IEPItTxCByw9x8FmnrCDexi9/cOUJOiI=
VITE_X402_RECEIVER=MUM3WPFNSBOGXAQ2XBMGZHGASSWX5TNR7HMU7PNDTSJZ4TPYTLJS7ECN2Y
VITE_X402_ASSET_ID=10458941
VITE_X402_API_URL=http://localhost:4021
VITE_FACILITATOR_URL=https://facilitator.goplausible.xyz
```

---

## Step 4: Wrap App with `<X402Provider>`

**`main.tsx`**:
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

---

## Step 5: Execute Paid API Calls in any Component

```tsx
import { useX402, WalletButton, PayButton } from './x402-sdk'

export default function FeaturePage() {
  const { pay } = useX402()

  const handleRunAnalysis = async () => {
    const res = await pay({
      endpoint: '/career-analysis',
      method: 'POST',
      body: { resumeText: '...' }
    })

    if (res.success) {
      console.log('Result data:', res.data)
    }
  }

  return (
    <div>
      <WalletButton />
      <button onClick={handleRunAnalysis}>Run Analysis ($0.01 USDC)</button>

      {/* Or use prebuilt PayButton */}
      <PayButton
        endpoint="/career-analysis"
        body={{ resumeText: '...' }}
        onSuccess={(data) => console.log('Paid data:', data)}
      />
    </div>
  )
}
```

---

## Step 6: Done! 🎉
Your application now automatically:
- Connects Pera, Defly, Exodus, and Lute wallets on Algorand TestNet
- Intercepts `402 Payment Required` HTTP responses
- Constructs and signs $0.01 USDC transactions
- Retries and delivers API response seamlessly
