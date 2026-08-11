[README.md](https://github.com/user-attachments/files/30923603/README.md)
# ⚡ CareerVolt — AI Career Intelligence

> **Paste any job description to instantly see how close you are — and exactly what to learn to reach 80%+.**

CareerVolt is a multi-agent career platform built on top of the **x402 (HTTP 402 Payment Required) protocol on Algorand TestNet**. It reuses the full payment-protected API architecture from the [x402-Project](https://github.com/marotipatre/x402-Project) hackathon starter kit (MIT license) and layers a career-intelligence engine on top of it.

![stack](https://img.shields.io/badge/stack-Hono%20·%20React%20·%20x402%20·%20Algorand-6366f1)

## ✨ Features

| Agent | What it does |
|-------|--------------|
| 🎯 **JD Matcher** | Paste a job description + resume → instant match score, matched/missing skills, and a learning plan with resources & timelines to reach **80%+** |
| 📄 **Resume Analyzer** | ATS scorecard, skill/role/education extraction, quantified-metric audit and actionable fixes |
| 🧭 **Roadmap Agent** | Phase-by-phase career roadmap (weekly milestones, deliverables, learning focus) personalized to your current skills |
| 🗺️ **Job Market Agent** | Maps your skills to in-demand roles with salary bands, demand and match-graded job listings |
| 🤖 **Copilot** | "Ask Copilot what to learn" — chat answers on skill gaps, interviews, salary and role fit, using your JD/resume as context |

## 🧠 Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    CAREERVOLT WEB  (React + Vite)            │
│  Landing · JD Matcher · Resume · Roadmap · Job Map · Copilot │
│  Wallet connect (Pera / Defly / Exodus / Lute) — x402 signer │
└──────────────────────────────┬───────────────────────────────┘
                               │ POST /api/agent  (CORS * )
┌──────────────────────────────▼───────────────────────────────┐
│              CAREERVOLT SERVER  (Hono, port 4021)            │
│                                                              │
│  CORS → Logging → [x402 payment middleware]                  │
│                    │  (enabled only in payment mode)          │
│                    ▼                                          │
│   ┌─────────────── AGENT HANDLERS ───────────────┐            │
│   │  Extractor   ·  Matcher   ·  Roadmap         │            │
│   │  Market      ·  Copilot                      │            │
│   └───────────────┬──────────────────────────────┘            │
│                   ▼                                           │
│        Knowledge Base (120+ skills, 12 roles,                │
│        roadmaps, salary & demand data, learning plan)         │
└──────────────┬────────────────────────────────────────────────┘
               │ HTTPS  (payment mode only)
┌──────────────▼────────────────────────────────────────────────┐
│       x402 FACILITATOR  (verify + settle USDC on TestNet)     │
└───────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start (zero setup — demo mode)

**Prerequisites:** Node.js ≥ 20.

```bash
# 1. Backend (port 4021)
cd server
npm install
npm start

# 2. Frontend (port 5173) — in a second terminal
cd web
npm install
npm run dev
```

Open **http://localhost:5173** → click **"Load sample"** on any tool → **Analyze**.

Demo mode runs all agents with **no wallet and no API key**. Each page shows the running agent's duration and findings.

## 💳 x402 Payment Mode (Algorand TestNet)

CareerVolt supports the full x402 pay-per-request flow from the original starter kit. Each agent endpoint is payment-protected:

| Endpoint | Agent | Price |
|----------|-------|-------|
| `POST /api/analyze/resume` | Resume Analyzer | $0.005 USDC |
| `POST /api/jd-match` | JD Matcher | $0.01 USDC |
| `POST /api/roadmap` | Roadmap | $0.01 USDC |
| `POST /api/job-map` | Job Market | $0.005 USDC |
| `POST /api/copilot` | Copilot | $0.005 USDC |

**Enable payment mode:**

1. Get TestNet USDC via [AlgoFaucet](https://dispenser.testnet.algorand.network) into a [Pera](https://perawallet.app)/[Defly](https://defly.io) wallet.
2. Backend — create `.env`:
   ```env
   AVM_ADDRESS=YOUR_WALLET_ADDRESS
   FACILITATOR_URL=https://facilitator.goplausible.xyz
   PAYMENTLESS_DEMO=false
   PORT=4021
   ```
3. Frontend — copy `.env.example` to `.env.local` (uses TestNet by default).
4. Restart the backend. Connect your wallet in the top-right of the UI — payments are signed and settled automatically per request.

## 🧪 Testing the API

```bash
curl http://localhost:4021/health                                   # {"status":"ok", "mode":"demo"}
curl -X POST http://localhost:4021/api/jd-match \
  -H "Content-Type: application/json" \
  -d '{"jd":"Senior Full Stack Developer, 5+ years, React, Node.js, AWS","resume":"Full Stack Developer, 3 years, React, Node.js, PostgreSQL, Docker, Git"}'
```

## 📁 Project Structure

```
careervolt/
├── server/
│   ├── index.ts                 Hono server + x402 payment middleware
│   ├── endpoints.config.ts      x402 payment-protected endpoint definitions
│   ├── data/knowledge.ts        Skills taxonomy, roles, roadmaps, market data, learning plans
│   └── handlers/
│       ├── shared.ts            Shared extraction engine (skills, roles, years, sections)
│       ├── resume-analyzer.ts   Resume Analyzer agent
│       ├── jd-matcher.ts        JD Matcher agent
│       ├── roadmap-agent.ts     Roadmap agent
│       ├── market-agent.ts      Job Market agent
│       └── copilot-agent.ts     Copilot / coach agent
└── web/
    └── src/
        ├── pages/               Landing · JdMatcher · ResumeAnalyzer · Roadmap · JobMap · Copilot
        ├── components/          Navbar · ConnectWallet · ScoreRing · SkillChips · AgentPanel
        └── utils/               api.ts (x402-aware fetch), types, samples
```

## 🛠️ Development Commands

```bash
# server
cd server && npm run dev        # watch mode
cd server && npm run typecheck

# web
cd web && npm run dev           # Vite dev server
cd web && npm run typecheck
cd web && npm run build
```

## 📚 License & Attribution

- CareerVolt is released under the **MIT License**.
- The **x402 payment architecture** (payment middleware, exact-payment schemes, facilitator integration, CORS/logging middleware, wallet connect flow, x402-aware fetch) is reused from the **[x402-Project](https://github.com/marotipatre/x402-Project)** hackathon starter kit, MIT licensed, with the browser wallet integration based on the algokit React template.
- x402 protocol: [x402.money](https://x402.money) · [GoPlausible facilitator](https://facilitator.goplausible.xyz)
