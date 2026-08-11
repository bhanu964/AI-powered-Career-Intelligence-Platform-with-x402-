/**
 * CareerVolt LLM bridge — provider-agnostic, key-ready.
 *
 * Works with any OpenAI-compatible chat endpoint. Configure via env:
 *   LLM_API_KEY    (required to enable real AI)
 *   LLM_MODEL      (optional override)
 *   LLM_BASE_URL   (optional; auto-detected for Gemini / Groq / OpenAI / DeepSeek)
 *
 * If no key is present the agents transparently fall back to the
 * built-in rule engine — the app stays fully functional in demo mode.
 */

export interface LLMResult {
  text: string
  provider: string
  model: string
  latencyMs: number
}

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LLMOptions {
  temperature?: number
  maxTokens?: number
  timeoutMs?: number
}

const readKey = () => (process.env.LLM_API_KEY ?? '').trim()
const readBase = () => (process.env.LLM_BASE_URL ?? '').trim()
const readModel = () => (process.env.LLM_MODEL ?? '').trim()

export const llmEnabled = () => readKey().length > 0

interface ProviderConfig {
  name: string
  base: string
  defaultModel: string
}

function detectProvider(): ProviderConfig {
  const url = readBase().toLowerCase()
  if (url.includes('generativelanguage') || url.includes('googleapis'))
    return { name: 'gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', defaultModel: 'gemini-2.0-flash' }
  if (url.includes('groq'))
    return { name: 'groq', base: 'https://api.groq.com/openai/v1', defaultModel: 'llama-3.3-70b-versatile' }
  if (url.includes('deepseek'))
    return { name: 'deepseek', base: 'https://api.deepseek.com', defaultModel: 'deepseek-chat' }
  if (url.includes('openai'))
    return { name: 'openai', base: 'https://api.openai.com/v1', defaultModel: 'gpt-4o-mini' }
  return { name: 'openai-compatible', base: readBase() || 'https://api.openai.com/v1', defaultModel: readModel() || 'gpt-4o-mini' }
}

export function providerLabel(): string | null {
  if (!llmEnabled()) return null
  const p = detectProvider()
  return `${p.name}/${readModel() || p.defaultModel}`
}

export async function chat(messages: LLMMessage[], opts: LLMOptions = {}): Promise<LLMResult | null> {
  if (!llmEnabled()) return null
  const { base, defaultModel } = detectProvider()
  const model = readModel() || defaultModel
  const url = base.replace(/\/+$/, '') + '/chat/completions'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 25000)
  const started = Date.now()
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${readKey()}` },
      body: JSON.stringify({
        model,
        messages,
        temperature: opts.temperature ?? 0.5,
        max_tokens: opts.maxTokens ?? 800,
      }),
      signal: controller.signal,
    })
    if (!res.ok) {
      const detail = await res.text().catch(() => '')
      console.warn(`LLM request failed (${res.status}): ${detail.slice(0, 200)}`)
      return null
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
    const text = data.choices?.[0]?.message?.content?.trim()
    if (!text) return null
    return { text, provider: readBase().includes('googleapis') ? 'gemini' : 'openai-compatible', model, latencyMs: Date.now() - started }
  } catch (err) {
    console.warn('LLM error:', (err as Error).message)
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** Ask the LLM to return strictly JSON, with graceful fallback to null. */
export async function completeJSON<T>(
  system: string,
  user: string,
  schemaHint: string,
): Promise<T | null> {
  const res = await chat(
    [
      {
        role: 'system',
        content: `${system}\nReturn ONLY valid JSON matching this exact shape: ${schemaHint}. No markdown fences, no commentary.`,
      },
      { role: 'user', content: user },
    ],
    { temperature: 0.4, maxTokens: 1200 },
  )
  if (!res) return null
  try {
    const cleaned = res.text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim()
    return JSON.parse(cleaned) as T
  } catch {
    console.warn('LLM JSON parse failed:', res.text.slice(0, 300))
    return null
  }
}
