/**
 * CareerVolt - AI Career Intelligence Server
 *
 * A multi-agent platform for resume analysis, JD matching, career
 * roadmaps, job mapping and an "Ask Copilot" career coach.
 *
 * Built on the x402 (HTTP 402 Payment Required) architecture from
 * https://github.com/marotipatre/x402-Project (MIT license).
 *
 * Two operation modes:
 *  1. PAYMENT MODE  - requires AVM_ADDRESS + FACILITATOR_URL (x402 paywall)
 *  2. DEMO MODE     - set PAYMENTLESS_DEMO=true (or omit env vars) to run
 *                     the agents freely with zero setup.
 */

import { config } from 'dotenv';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { paymentMiddleware } from '@x402/hono';
import { x402ResourceServer, HTTPFacilitatorClient } from '@x402/core/server';
import { ExactAvmScheme } from '@x402/avm/exact/server';

import { handleResumeAnalyzeRequest } from './handlers/resume-analyzer';
import { handleJdMatchRequest } from './handlers/jd-matcher';
import { handleRoadmapRequest } from './handlers/roadmap-agent';
import { handleJobMapRequest } from './handlers/market-agent';
import { handleCopilotRequest } from './handlers/copilot-agent';
import { handleInterviewRequest } from './handlers/interview-agent';

import createPaymentConfig, { EndpointConfig, X402_ALGORAND_MAINNET_NETWORK } from './endpoints.config';
import { ROLES, SKILLS } from './data/knowledge';

config();

// ════════════════════════════════════════════════════════════════
// CONFIGURATION
// ════════════════════════════════════════════════════════════════

const avmAddress = process.env.AVM_ADDRESS;
const facilitatorUrl = process.env.FACILITATOR_URL;
const port = parseInt(process.env.PORT || '4021', 10);
const paymentless = process.env.PAYMENTLESS_DEMO === 'true' || !avmAddress || !facilitatorUrl;

console.log('\n' + '═'.repeat(64));
console.log('⚡ CAREERVOLT - AI Career Intelligence Server');
console.log('═'.repeat(64));
console.log(`  Mode:       ${paymentless ? 'DEMO (paymentless)' : 'x402 PAYMENT'}`);
console.log(`  Port:       ${port}`);
if (!paymentless) {
  console.log(`  Receiver:   ${avmAddress}`);
  console.log(`  Facilitator: ${facilitatorUrl}`);
}
console.log('═'.repeat(64) + '\n');

const app = new Hono();

// ════════════════════════════════════════════════════════════════
// MIDDLEWARE
// ════════════════════════════════════════════════════════════════

app.use('*', async (c, next) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, PUT, DELETE, HEAD',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Expose-Headers': '*',
    'Access-Control-Max-Age': '86400',
  };
  if (c.req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  Object.entries(corsHeaders).forEach(([key, value]) => c.header(key, value));
  await next();
});

app.use('*', async (c, next) => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${c.req.method.toUpperCase()} ${c.req.path}`);
  await next();
  console.log(`  → ${c.res.status}`);
});

if (!paymentless && avmAddress) {
  const facilitatorClient = new HTTPFacilitatorClient({ url: facilitatorUrl! });
  const x402Server = new x402ResourceServer(facilitatorClient).register(
    X402_ALGORAND_MAINNET_NETWORK,
    new ExactAvmScheme(),
  );
  const paymentConfig: EndpointConfig = createPaymentConfig(avmAddress);
  console.log('📋 Payment-Protected Endpoints:');
  Object.entries(paymentConfig).forEach(([route, cfg]) => {
    console.log(`   ${route} - ${cfg.accepts[0]?.price ?? '?'} USDC`);
  });
  app.use('/api/*', paymentMiddleware(paymentConfig as never, x402Server));
  console.log('\n');
} else {
  console.log('🟢 Demo mode: agents run without payment. Set AVM_ADDRESS +');
  console.log('   FACILITATOR_URL and remove PAYMENTLESS_DEMO to enable x402.\n');
}

// ════════════════════════════════════════════════════════════════
// AGENT ROUTES
// ════════════════════════════════════════════════════════════════

app.post('/api/analyze/resume', handleResumeAnalyzeRequest);
app.post('/api/jd-match', handleJdMatchRequest);
app.post('/api/roadmap', handleRoadmapRequest);
app.post('/api/job-map', handleJobMapRequest);
app.post('/api/copilot', handleCopilotRequest);
app.post('/api/interview', handleInterviewRequest);

// ════════════════════════════════════════════════════════════════
// PUBLIC ROUTES
// ════════════════════════════════════════════════════════════════

app.get('/health', (c) =>
  c.json({ status: 'ok', service: 'careervolt-server', mode: paymentless ? 'demo' : 'x402', uptime: process.uptime() }),
);

app.get('/api/roles', (c) =>
  c.json({
    roles: ROLES.map((r) => ({
      title: r.title,
      category: r.category,
      level: r.level,
      demand: r.demand,
      salaryRange: r.salaryRange,
      coreSkills: r.coreSkills,
      summary: r.summary,
    })),
  }),
);

app.get('/api/skills', (c) => c.json({ count: SKILLS.length, categories: [...new Set(SKILLS.map((s) => s.category))] }));

app.notFound((c) => c.json({ error: 'Endpoint not found', path: c.req.path, hint: 'Try GET /health' }, 404));

serve({ fetch: app.fetch, port }, () => {
  console.log('═'.repeat(64));
  console.log('✅ CareerVolt server running');
  console.log(`  Health:  http://localhost:${port}/health`);
  console.log(`  Agents:  /api/analyze/resume, /api/jd-match, /api/roadmap, /api/job-map, /api/copilot`);
  console.log('═'.repeat(64));
});
