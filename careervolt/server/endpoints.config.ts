/**
 * CareerVolt - Payment Configuration (MAINNET)
 *
 * Defines all payment-protected endpoints using the x402 protocol
 * (HTTP 402 Payment Required) on Algorand Mainnet.
 */

// 1. Swap to the Mainnet USDC ID (31566704)
import { USDC_MAINNET_ASA_ID } from '@x402/avm';

// 2. Use the exact Mainnet CAIP-2 Network Identifier
export const X402_ALGORAND_MAINNET_NETWORK = 'algorand:wGHE2Pwdvd7S12BL5FaOP20EGYesN73ktiC1qzkkit8=';

// 3. Update your interface to support the Bazaar extensions block
export interface EndpointConfig {
  [key: string]: {
    accepts: Array<{
      scheme: 'exact';
      price: string;
      network: string;
      payTo: string;
      extra: { asset: number };
    }>;
    description: string;
    extensions?: {
      bazaar: {
        description: string;
        tags: string[];
      };
    };
  };
}

export function createPaymentConfig(avmAddress: string): EndpointConfig {
  return {
    'POST /api/analyze/resume': {
      accepts: [
        {
          scheme: 'exact',
          price: '$0.002',
          network: X402_ALGORAND_MAINNET_NETWORK, // Switched to Mainnet
          payTo: avmAddress,
          extra: { asset: Number(USDC_MAINNET_ASA_ID) }, // Mainnet USDC
        },
      ],
      description: 'Resume Analyzer agent - Pay $0.002 USDC',
      
      // 4. ADD BAZAAR DISCOVERY: This is what indexes you on the leaderboard!
      extensions: {
        bazaar: {
          description: "CareerVolt Resume Analyzer - Instantly compares a resume against ATS standards and identifies gaps.",
          tags: ["x402-global-challenge", "career", "ai"]
        }
      }
    },
    'POST /api/jd-match': {
      accepts: [
        {
          scheme: 'exact',
          price: '$0.01',
          network: X402_ALGORAND_MAINNET_NETWORK,
          payTo: avmAddress,
          extra: { asset: Number(USDC_MAINNET_ASA_ID) },
        },
      ],
      description: 'JD Matcher agent - Pay $0.01 USDC',
      extensions: {
        bazaar: {
          description: "CareerVolt JD Matcher - Evaluates candidate fit against a specific job description.",
          tags: ["x402-global-challenge", "career", "ai"]
        }
      }
    },
    'POST /api/roadmap': {
      accepts: [
        {
          scheme: 'exact',
          price: '$0.01',
          network: X402_ALGORAND_MAINNET_NETWORK,
          payTo: avmAddress,
          extra: { asset: Number(USDC_MAINNET_ASA_ID) },
        },
      ],
      description: 'Career Roadmap agent - Pay $0.01 USDC',
      extensions: {
        bazaar: {
          description: "CareerVolt Roadmap - Generates a customized career progression path.",
          tags: ["x402-global-challenge", "career"]
        }
      }
    },
    'POST /api/job-map': {
      accepts: [
        {
          scheme: 'exact',
          price: '$0.002',
          network: X402_ALGORAND_MAINNET_NETWORK,
          payTo: avmAddress,
          extra: { asset: Number(USDC_MAINNET_ASA_ID) },
        },
      ],
      description: 'Job Market agent - Pay $0.002 USDC',
      extensions: {
        bazaar: {
          description: "CareerVolt Job Map - Analyzes current market trends and salary data.",
          tags: ["x402-global-challenge", "market-data"]
        }
      }
    },
    'POST /api/copilot': {
      accepts: [
        {
          scheme: 'exact',
          price: '$0.002',
          network: X402_ALGORAND_MAINNET_NETWORK,
          payTo: avmAddress,
          extra: { asset: Number(USDC_MAINNET_ASA_ID) },
        },
      ],
      description: 'Copilot agent - Pay $0.002 USDC',
      extensions: {
        bazaar: {
          description: "CareerVolt Copilot - Your AI assistant for navigating job applications.",
          tags: ["x402-global-challenge", "ai", "assistant"]
        }
      }
    },
    'POST /api/interview': {
      accepts: [
        {
          scheme: 'exact',
          price: '$0.002',
          network: X402_ALGORAND_MAINNET_NETWORK,
          payTo: avmAddress,
          extra: { asset: Number(USDC_MAINNET_ASA_ID) },
        },
      ],
      description: 'Mock Interview & Salary agent - Pay $0.002 USDC',
      extensions: {
        bazaar: {
          description: "CareerVolt Mock Interview - Live AI interview practice and salary negotiation prep.",
          tags: ["x402-global-challenge", "interview", "ai"]
        }
      }
    },
  };
}

export default createPaymentConfig;