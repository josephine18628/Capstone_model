import { openRouterChatStructured, openRouterFreeChat } from './openrouter'

// Rate limiting configurations
const RATE_LIMITS = {
  semanticScholar: {
    requestsPerMinute: 20, // 100 per 5 minutes = 20 per minute
    delayMs: 3000
  },
  arxiv: {
    requestsPerMinute: 20, // Conservative approach
    delayMs: 3000
  },
  core: {
    requestsPerMinute: 10, // Conservative for unauthenticated
    delayMs: 6000
  }
}

// In-memory rate limiting (in production, use Redis)
const rateLimiters = {
  semanticScholar: { lastRequest: 0, requestCount: 0 },
  arxiv: { lastRequest: 0, requestCount: 0 },
  core: { lastRequest: 0, requestCount: 0 }
}

interface ResearchPaper {
  id: string
  title: string
  abstract: string
  fullText?: string
  authors: string[]
  publicationDate: string
  source: 'semantic-scholar' | 'arxiv' | 'core'
  url?: string
  doi?: string
  citationCount?: number
  openAccessPdf?: string
}

interface SearchResult {
  papers: ResearchPaper[]
  totalCount: number
  source: string
}

export class ResearchAPIClient {
  private static async enforceRateLimit(apiName: keyof typeof RATE_LIMITS): Promise<void> {
    const limit = RATE_LIMITS[apiName]
    const limiter = rateLimiters[apiName]
    
    const now = Date.now()
    const timeSinceLastRequest = now - limiter.lastRequest
    
    if (timeSinceLastRequest < limit.delayMs) {
      const waitTime = limit.delayMs - timeSinceLastRequest
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
    
    limiter.lastRequest = Date.now()
  }

  // Semantic Scholar API Client
  static async searchSemanticScholar(query: string, limit = 10): Promise<SearchResult> {
    await this.enforceRateLimit('semanticScholar')
    
    try {
      const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=${limit}&fields=paperId,title,abstract,authors,publicationDate,citationCount,openAccessPdf,url`
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Kowari/1.0 (research@kowari.com)'
        }
      })
      
      if (!response.ok) {
        throw new Error(`Semantic Scholar API error: ${response.status}`)
      }
      
      const data = await response.json()
      
      const papers: ResearchPaper[] = data.data?.map((paper: any) => ({
        id: paper.paperId,
        title: paper.title || 'Untitled',
        abstract: paper.abstract || 'No abstract available',
        authors: paper.authors?.map((author: any) => author.name) || [],
        publicationDate: paper.publicationDate || 'Unknown',
        source: 'semantic-scholar' as const,
        url: paper.url,
        citationCount: paper.citationCount,
        openAccessPdf: paper.openAccessPdf?.url
      })) || []
      
      return {
        papers,
        totalCount: data.total || 0,
        source: 'Semantic Scholar'
      }
    } catch (error) {
      console.error('Semantic Scholar API error:', error)
      return { papers: [], totalCount: 0, source: 'Semantic Scholar' }
    }
  }

  // arXiv API Client
  static async searchArxiv(query: string, limit = 10): Promise<SearchResult> {
    await this.enforceRateLimit('arxiv')
    
    try {
      const url = `http://export.arxiv.org/api/query?search_query=${encodeURIComponent(query)}&start=0&max_results=${limit}&sortBy=relevance&sortOrder=descending`
      
      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error(`arXiv API error: ${response.status}`)
      }
      
      const xmlText = await response.text()
      const papers = this.parseArxivXML(xmlText)
      
      return {
        papers,
        totalCount: papers.length,
        source: 'arXiv'
      }
    } catch (error) {
      console.error('arXiv API error:', error)
      return { papers: [], totalCount: 0, source: 'arXiv' }
    }
  }

  // CORE API Client
  static async searchCore(query: string, limit = 10): Promise<SearchResult> {
    await this.enforceRateLimit('core')
    
    try {
      const url = `https://api.core.ac.uk/v3/search/works?q=${encodeURIComponent(query)}&limit=${limit}`
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Kowari/1.0 (research@kowari.com)'
        }
      })
      
      if (!response.ok) {
        throw new Error(`CORE API error: ${response.status}`)
      }
      
      const data = await response.json()
      
      const papers: ResearchPaper[] = data.results?.map((work: any) => ({
        id: work.id,
        title: work.title || 'Untitled',
        abstract: work.abstract || 'No abstract available',
        fullText: work.fullText, // CORE often provides full text
        authors: work.authors?.map((author: any) => author.name) || [],
        publicationDate: work.publishedDate || work.depositedDate || 'Unknown',
        source: 'core' as const,
        url: work.downloadUrl || work.links?.find((link: any) => link.type === 'display')?.url,
        doi: work.doi
      })) || []
      
      return {
        papers,
        totalCount: data.totalHits || 0,
        source: 'CORE'
      }
    } catch (error) {
      console.error('CORE API error:', error)
      return { papers: [], totalCount: 0, source: 'CORE' }
    }
  }

  // Parse arXiv XML response
  private static parseArxivXML(xmlText: string): ResearchPaper[] {
    try {
      // Basic XML parsing for arXiv format
      const entries = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) || []
      
      return entries.map((entry, index) => {
        const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || 'Untitled'
        const abstract = entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.trim() || 'No abstract available'
        const published = entry.match(/<published>([\s\S]*?)<\/published>/)?.[1]?.trim() || 'Unknown'
        const id = entry.match(/<id>([\s\S]*?)<\/id>/)?.[1]?.trim() || `arxiv_${index}`
        
        const authorMatches = entry.match(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g) || []
        const authors = authorMatches.map(match => 
          match.match(/<name>([\s\S]*?)<\/name>/)?.[1]?.trim() || 'Unknown Author'
        )
        
        return {
          id,
          title,
          abstract,
          authors,
          publicationDate: published,
          source: 'arxiv' as const,
          url: id
        }
      })
    } catch (error) {
      console.error('Error parsing arXiv XML:', error)
      return []
    }
  }

  // Comprehensive search across all APIs
  static async searchAll(query: string, limitPerSource = 5): Promise<{
    allPapers: ResearchPaper[]
    bySource: Record<string, SearchResult>
  }> {
    const [semanticResult, arxivResult, coreResult] = await Promise.allSettled([
      this.searchSemanticScholar(query, limitPerSource),
      this.searchArxiv(query, limitPerSource),
      this.searchCore(query, limitPerSource)
    ])

    const results = {
      semantic: semanticResult.status === 'fulfilled' ? semanticResult.value : { papers: [], totalCount: 0, source: 'Semantic Scholar' },
      arxiv: arxivResult.status === 'fulfilled' ? arxivResult.value : { papers: [], totalCount: 0, source: 'arXiv' },
      core: coreResult.status === 'fulfilled' ? coreResult.value : { papers: [], totalCount: 0, source: 'CORE' }
    }

    const allPapers = [
      ...results.semantic.papers,
      ...results.arxiv.papers,
      ...results.core.papers
    ]

    return {
      allPapers,
      bySource: results
    }
  }

  // Get full text for a paper if available
  static async getFullText(paper: ResearchPaper): Promise<string | null> {
    if (paper.fullText) {
      return paper.fullText
    }

    if (paper.openAccessPdf) {
      try {
        // For PDF URLs, we'd need a PDF parsing service
        // For now, return the URL - in production, implement PDF text extraction
        return `[PDF available at: ${paper.openAccessPdf}]`
      } catch (error) {
        console.error('Error fetching PDF:', error)
      }
    }

    return null
  }

  // Summarize paper content using OpenRouter free models
  static async summarizePaper(paper: ResearchPaper): Promise<string> {
    try {
      const content = paper.fullText || paper.abstract
      
      if (!content || content.length < 100) {
        return paper.abstract || 'No content available for summarization'
      }

      const prompt = `Summarize this research paper for thesis integration. Focus on:
1. Key findings and contributions
2. Methodology used
3. Practical implications
4. Relevance for future research

Paper Title: ${paper.title}
Authors: ${paper.authors.join(', ')}
Content: ${content}`

      const response = await openRouterFreeChat({
        model: 'deepseek/deepseek-v3-0324:free', // Using free model for summarization
        messages: [
          {
            role: 'system',
            content: 'You are an expert research assistant. Create concise, informative summaries of research papers that highlight the most important aspects for academic thesis integration. Respond in JSON format with the following structure: {"summary": "...", "key_findings": ["...", "..."], "methodology": "...", "implications": "...", "relevance_score": 8}'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        maxTokens: 2000
      })

      const parsed = JSON.parse(response)
      return `**Summary:** ${parsed.summary}

**Key Findings:**
${parsed.key_findings.map((finding: string) => `• ${finding}`).join('\n')}

**Methodology:** ${parsed.methodology}

**Implications:** ${parsed.implications}

**Relevance Score:** ${parsed.relevance_score}/10`

    } catch (error) {
      console.error('Error summarizing paper:', error)
      return paper.abstract || 'Summary unavailable'
    }
  }

  // Batch process multiple papers for thesis enhancement
  static async processPapersForThesis(papers: ResearchPaper[]): Promise<{
    summaries: Array<{ paper: ResearchPaper; summary: string }>
    combinedContext: string
  }> {
    const summaries = []
    
    for (const paper of papers) {
      try {
        const summary = await this.summarizePaper(paper)
        summaries.push({ paper, summary })
        
        // Add delay between summarizations to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 1000))
      } catch (error) {
        console.error(`Error processing paper ${paper.title}:`, error)
      }
    }

    const combinedContext = summaries
      .map(({ paper, summary }) => `
**Paper: ${paper.title}**
**Authors:** ${paper.authors.join(', ')}
**Source:** ${paper.source}
**Published:** ${paper.publicationDate}

${summary}

---`)
      .join('\n')

    return { summaries, combinedContext }
  }
}
