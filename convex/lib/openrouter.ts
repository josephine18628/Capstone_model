interface OpenRouterMessage {
    role: 'system' | 'user' | 'assistant'
    content: string
}

// Rate limiting for OpenRouter API
let lastOpenRouterRequest = 0
const OPENROUTER_RATE_LIMIT_MS = 1000 // 1 request per second to avoid rate limits

async function enforceOpenRouterRateLimit(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - lastOpenRouterRequest

    if (timeSinceLastRequest < OPENROUTER_RATE_LIMIT_MS) {
        const waitTime = OPENROUTER_RATE_LIMIT_MS - timeSinceLastRequest
        await new Promise(resolve => setTimeout(resolve, waitTime))
    }

    lastOpenRouterRequest = Date.now()
}

export async function openRouterChatStructured(params: {
    model?: string
    messages: OpenRouterMessage[]
    schema: any
    temperature?: number
}) {
    // Enforce rate limiting before making request
    await enforceOpenRouterRateLimit()

    const { model = 'nex-agi/deepseek-v3.1-nex-n1:free', messages, schema, temperature = 0.2 } = params
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
            model,
            messages,
            temperature,
            response_format: {
                type: 'json_schema',
                json_schema: schema,
            },
        }),
    })
    if (!res.ok) throw new Error('OpenRouter API error')
    const data = await res.json()
    const text = data.choices?.[0]?.message?.content || ''
    return text
}

export async function generateIdeasWithOpenRouter(prompt: string) {
    const res = await fetch('https://openrouter.ai/api/v1/generate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({ prompt }),
    })
    if (!res.ok) throw new Error('OpenRouter API error')
    return res.json()
}

export async function validateIdeaWithOpenRouter(idea: string) {
    const res = await fetch('https://openrouter.ai/api/v1/validate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({ idea }),
    })
    if (!res.ok) throw new Error('OpenRouter API error')
    return res.json()
}

// Free model chat completion for cost-effective processing
export async function openRouterFreeChat(params: {
    model?: 'deepseek/deepseek-v3-0324:free' | 'meta-llama/llama-3.3-70b-instruct:free' | 'qwen/qwen-3-30b-a3b:free'
    messages: OpenRouterMessage[]
    temperature?: number
    maxTokens?: number
}) {
    const {
        model = 'deepseek/deepseek-v3-0324:free',
        messages,
        temperature = 0.3,
        maxTokens = 4000
    } = params

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
            model,
            messages,
            temperature,
            max_tokens: maxTokens,
        }),
    })

    if (!res.ok) {
        const errorText = await res.text()
        throw new Error(`OpenRouter API error: ${res.status} - ${errorText}`)
    }

    const data = await res.json()
    return data.choices?.[0]?.message?.content || ''
}
