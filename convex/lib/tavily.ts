interface TavilySearchOptions {
    query: string
    search_depth?: 'basic' | 'advanced'
    include_domains?: string[]
    exclude_domains?: string[]
    max_results?: number
    include_answer?: boolean
    include_raw_content?: boolean
    include_images?: boolean
}

interface TavilySearchResult {
    url: string
    title: string
    content: string
    score: number
    published_date?: string
    raw_content?: string
}

interface TavilyResponse {
    answer?: string
    query: string
    follow_up_questions?: string[]
    images?: string[]
    results: TavilySearchResult[]
    response_time: number
}

export async function searchTavily(options: TavilySearchOptions): Promise<TavilyResponse> {
    const {
        query,
        search_depth = 'basic',
        include_domains = [],
        exclude_domains = [],
        max_results = 5,
        include_answer = true,
        include_raw_content = false,
        include_images = false
    } = options

    const payload = {
        query,
        search_depth,
        max_results,
        include_answer,
        include_raw_content,
        include_images,
        ...(include_domains.length > 0 && { include_domains }),
        ...(exclude_domains.length > 0 && { exclude_domains })
    }

    const res = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.TAVILY_API_KEY}`,
        },
        body: JSON.stringify(payload),
    })

    if (!res.ok) {
        const errorText = await res.text()
        throw new Error(`Tavily API error: ${res.status} - ${errorText}`)
    }

    return res.json()
}

// Enhanced search for document generation with specific focus areas
export async function searchTavilyForDocument(topic: string, documentType: string): Promise<{
    contextualInfo: TavilySearchResult[]
    marketInsights?: TavilySearchResult[]
    technicalInfo?: TavilySearchResult[]
    academicSources?: TavilySearchResult[]
    answer?: string
}> {
    try {
        // Main contextual search
        const mainSearch = await searchTavily({
            query: `${topic} ${documentType} comprehensive guide requirements`,
            search_depth: 'advanced',
            max_results: 5,
            include_answer: true,
            exclude_domains: ['wikipedia.org'] // Prefer more specialized sources
        })

        let marketInsights: TavilySearchResult[] = []
        let technicalInfo: TavilySearchResult[] = []
        let academicSources: TavilySearchResult[] = []

        // Document-type specific searches
        switch (documentType.toLowerCase()) {
            case 'business_plan':
            case 'market_research':
                const marketSearch = await searchTavily({
                    query: `${topic} market analysis trends industry insights 2024`,
                    search_depth: 'advanced',
                    max_results: 3,
                    include_domains: ['mckinsey.com', 'deloitte.com', 'pwc.com', 'statista.com']
                })
                marketInsights = marketSearch.results
                break

            case 'technical_spec':
            case 'prd':
                const techSearch = await searchTavily({
                    query: `${topic} technical requirements architecture best practices`,
                    search_depth: 'advanced',
                    max_results: 3,
                    include_domains: ['github.com', 'stackoverflow.com', 'medium.com', 'dev.to']
                })
                technicalInfo = techSearch.results
                break

            case 'thesis':
            case 'literature_review':
                const academicSearch = await searchTavily({
                    query: `${topic} academic research recent studies methodology`,
                    search_depth: 'advanced',
                    max_results: 3,
                    include_domains: ['scholar.google.com', 'researchgate.net', 'ieee.org', 'acm.org']
                })
                academicSources = academicSearch.results
                break
        }

        return {
            contextualInfo: mainSearch.results,
            marketInsights,
            technicalInfo,
            academicSources,
            answer: mainSearch.answer
        }

    } catch (error) {
        console.error('Tavily search error:', error)
        return {
            contextualInfo: [],
            answer: undefined
        }
    }
}

// Extract content from specific URLs for detailed information
export async function extractTavilyContent(urls: string[]): Promise<{
    url: string
    content: string
    title?: string
}[]> {
    try {
        const results = []

        for (const url of urls.slice(0, 3)) { // Limit to 3 URLs for cost control
            const res = await fetch('https://api.tavily.com/extract', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.TAVILY_API_KEY}`,
                },
                body: JSON.stringify({ urls: [url] }),
            })

            if (res.ok) {
                const data = await res.json()
                if (data.results && data.results.length > 0) {
                    results.push(data.results[0])
                }
            }
        }

        return results
    } catch (error) {
        console.error('Tavily extract error:', error)
        return []
    }
}

// Rate limiting helper
let lastTavilyRequest = 0
const TAVILY_RATE_LIMIT_MS = 1000 // 1 request per second to be safe

export async function rateLimitedTavilySearch(options: TavilySearchOptions): Promise<TavilyResponse> {
    const now = Date.now()
    const timeSinceLastRequest = now - lastTavilyRequest

    if (timeSinceLastRequest < TAVILY_RATE_LIMIT_MS) {
        const waitTime = TAVILY_RATE_LIMIT_MS - timeSinceLastRequest
        await new Promise(resolve => setTimeout(resolve, waitTime))
    }

    lastTavilyRequest = Date.now()
    return searchTavily(options)
} 
