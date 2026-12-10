import { action } from "./_generated/server";
import { v } from "convex/values";
import { searchTavily } from "./lib/tavily";

// CrossRef API Response Types
interface CrossRefWork {
    DOI: string
    title?: string[]
    author?: Array<{ given?: string; family?: string }>
    published?: { 'date-parts'?: number[][] }
    'container-title'?: string[]
    'is-referenced-by-count'?: number
    abstract?: string
    URL?: string
}

interface CrossRefResponse {
    status: string
    message: {
        items: CrossRefWork[]
        'total-results': number
    }
}

// Types matching the frontend expectations
interface GraphNode {
    paperId: string
    title: string
    abstract?: string
    year?: number
    authors?: string[]
    venue?: string
    citationCount?: number
    url?: string
    isSeed: boolean
    source: 'Semantic Scholar' | 'CrossRef' | 'Tavily' | 'arXiv' | 'CORE' | 'OpenAlex' | 'PubMed' | 'Unpaywall' | 'BASE' | 'Foundational'
    sourceMetadata?: {
        doi?: string
        openAccessPdf?: string
        isPeerReviewed?: boolean
    }
}

interface GraphEdge {
    source: string
    target: string
    type: 'citation' | 'reference'
}

interface SemanticScholarPaper {
    paperId: string
    title: string
    abstract?: string
    year?: number
    authors?: Array<{ name: string; authorId?: string }>
    venue?: string
    citationCount?: number
    referenceCount?: number
    url?: string
    isOpenAccess?: boolean
    externalIds?: {
        DOI?: string
        ArXiv?: string
        PubMed?: string
    }
    _source?: 'Semantic Scholar' | 'CrossRef' | 'Foundational' | 'arXiv' | 'CORE' | 'OpenAlex' | 'PubMed' | 'BASE' // Track original source
}

/**
 * Search arXiv for STEM papers and preprints
 * arXiv is great for recent research in physics, math, CS, etc.
 */
async function searchArxiv(query: string, limit: number = 10): Promise<SemanticScholarPaper[]> {
    try {
        const searchUrl = `http://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(query)}&start=0&max_results=${limit}&sortBy=relevance&sortOrder=descending`;
        
        const response = await fetch(searchUrl);
        if (!response.ok) {
            console.log(`arXiv API returned ${response.status}`);
            return [];
        }

        const xmlText = await response.text();
        const papers = parseArxivXML(xmlText);
        
        console.log(`arXiv found ${papers.length} papers`);
        return papers;
    } catch (error) {
        console.error('arXiv search error:', error);
        return [];
    }
}

/**
 * Parse arXiv XML response into our paper format
 */
function parseArxivXML(xmlText: string): SemanticScholarPaper[] {
    try {
        const entries = xmlText.match(/<entry>[\s\S]*?<\/entry>/g) || [];
        
        return entries.map((entry, index) => {
            const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim().replace(/\s+/g, ' ') || 'Untitled';
            const abstract = entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.trim().replace(/\s+/g, ' ') || '';
            const published = entry.match(/<published>([\s\S]*?)<\/published>/)?.[1]?.trim() || '';
            const id = entry.match(/<id>([\s\S]*?)<\/id>/)?.[1]?.trim() || `arxiv_${index}`;
            const doi = entry.match(/<arxiv:doi>([\s\S]*?)<\/arxiv:doi>/)?.[1]?.trim();
            
            const year = published ? parseInt(published.substring(0, 4)) : undefined;
            
            const authorMatches = entry.match(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/g) || [];
            const authors = authorMatches.map(match => ({
                name: match.match(/<name>([\s\S]*?)<\/name>/)?.[1]?.trim() || 'Unknown'
            }));
            
            // Extract arXiv ID for better paper ID
            const arxivId = id.match(/arxiv\.org\/abs\/([\d.]+)/)?.[1] || `arxiv_${index}`;
            
            return {
                paperId: `arxiv-${arxivId}`,
                title: title,
                abstract: abstract,
                year: year,
                authors: authors,
                venue: 'arXiv Preprint',
                citationCount: 0, // arXiv doesn't provide citation counts
                url: id,
                externalIds: {
                    ArXiv: arxivId,
                    DOI: doi
                },
                _source: 'arXiv' as const
            };
        });
    } catch (error) {
        console.error('Error parsing arXiv XML:', error);
        return [];
    }
}

/**
 * Search CORE for open access papers
 * CORE has 200M+ open access papers with full text often available
 */
async function searchCORE(query: string, limit: number = 10): Promise<SemanticScholarPaper[]> {
    try {
        const searchUrl = `https://api.core.ac.uk/v3/search/works?q=${encodeURIComponent(query)}&limit=${limit}`;
        
        const response = await fetch(searchUrl, {
            headers: {
                'User-Agent': 'ResearchGraphBot/1.0 (mailto:research@kowari.app)',
            }
        });

        if (!response.ok) {
            console.log(`CORE API returned ${response.status}`);
            return [];
        }

        const data = await response.json();
        const works = data.results || [];
        
        console.log(`CORE found ${works.length} works`);
        
        const papers: SemanticScholarPaper[] = works.map((work: any) => {
            const year = work.publishedDate ? parseInt(work.publishedDate.substring(0, 4)) : 
                        work.depositedDate ? parseInt(work.depositedDate.substring(0, 4)) : undefined;
            
            const authors = work.authors?.map((author: any) => ({
                name: author.name || 'Unknown'
            })) || [];
            
            return {
                paperId: `core-${work.id}`,
                title: work.title || 'Untitled',
                abstract: work.abstract || work.description,
                year: year,
                authors: authors,
                venue: work.publisher || work.journals?.[0] || 'CORE Repository',
                citationCount: 0, // CORE doesn't provide citation counts
                url: work.downloadUrl || work.links?.find((l: any) => l.type === 'display')?.url,
                externalIds: {
                    DOI: work.doi
                },
                isOpenAccess: true,
                _source: 'CORE' as const
            };
        });
        
        return papers;
    } catch (error) {
        console.error('CORE search error:', error);
        return [];
    }
}

/**
 * Search OpenAlex for academic papers
 * OpenAlex is free, open, and has 240M+ works (Microsoft Academic replacement)
 */
async function searchOpenAlex(query: string, limit: number = 10): Promise<SemanticScholarPaper[]> {
    try {
        const searchUrl = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=${limit}&mailto=research@kowari.app`;
        
        const response = await fetch(searchUrl);

        if (!response.ok) {
            console.log(`OpenAlex API returned ${response.status}`);
            return [];
        }

        const data = await response.json();
        const works = data.results || [];
        
        console.log(`OpenAlex found ${works.length} works`);
        
        const papers: SemanticScholarPaper[] = works.map((work: any) => {
            const year = work.publication_year;
            
            const authors = work.authorships?.map((authorship: any) => ({
                name: authorship.author?.display_name || 'Unknown'
            })) || [];
            
            return {
                paperId: `openalex-${work.id?.replace('https://openalex.org/', '')}`,
                title: work.title || 'Untitled',
                abstract: work.abstract || work.abstract_inverted_index ? '[Abstract available]' : undefined,
                year: year,
                authors: authors,
                venue: work.primary_location?.source?.display_name || 'OpenAlex',
                citationCount: work.cited_by_count || 0,
                url: work.doi ? `https://doi.org/${work.doi}` : work.primary_location?.landing_page_url,
                externalIds: {
                    DOI: work.doi,
                    PubMed: work.ids?.pmid
                },
                isOpenAccess: work.open_access?.is_oa,
                _source: 'OpenAlex' as const
            };
        });
        
        return papers;
    } catch (error) {
        console.error('OpenAlex search error:', error);
        return [];
    }
}

/**
 * Search PubMed for medical and life sciences papers
 * PubMed has 35M+ citations from biomedical literature
 */
async function searchPubMed(query: string, limit: number = 10): Promise<SemanticScholarPaper[]> {
    try {
        // Step 1: Search for paper IDs
        const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=${limit}&retmode=json&sort=relevance`;
        
        const searchResponse = await fetch(searchUrl);
        if (!searchResponse.ok) {
            console.log(`PubMed search returned ${searchResponse.status}`);
            return [];
        }

        const searchData = await searchResponse.json();
        const ids = searchData.esearchresult?.idlist || [];
        
        if (ids.length === 0) {
            console.log('PubMed found 0 papers');
            return [];
        }

        // Step 2: Fetch summaries for the IDs
        const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`;
        
        const summaryResponse = await fetch(summaryUrl);
        if (!summaryResponse.ok) {
            return [];
        }

        const summaryData = await summaryResponse.json();
        const results = summaryData.result || {};
        
        console.log(`PubMed found ${ids.length} papers`);
        
        const papers: SemanticScholarPaper[] = ids.map((id: string) => {
            const paper = results[id];
            if (!paper) return null;
            
            const year = parseInt(paper.pubdate?.substring(0, 4) || '0');
            const authors = paper.authors?.map((author: any) => ({
                name: author.name || 'Unknown'
            })) || [];
            
            return {
                paperId: `pubmed-${id}`,
                title: paper.title || 'Untitled',
                abstract: paper.abstract || undefined,
                year: year || undefined,
                authors: authors,
                venue: paper.source || 'PubMed',
                citationCount: 0, // PubMed doesn't provide citation counts directly
                url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
                externalIds: {
                    PubMed: id,
                    DOI: paper.elocationid?.match(/doi: (.*)/)?.[1]
                },
                _source: 'PubMed' as const
            };
        }).filter(Boolean) as SemanticScholarPaper[];
        
        return papers;
    } catch (error) {
        console.error('PubMed search error:', error);
        return [];
    }
}

/**
 * Search BASE (Bielefeld Academic Search Engine)
 * BASE has 340M+ documents from 10,000+ sources
 */
async function searchBASE(query: string, limit: number = 10): Promise<SemanticScholarPaper[]> {
    try {
        const searchUrl = `https://api.base-search.net/cgi-bin/BaseHttpSearchInterface.fcgi?func=PerformSearch&query=${encodeURIComponent(query)}&format=json&hits=${limit}`;
        
        const response = await fetch(searchUrl);
        if (!response.ok) {
            console.log(`BASE API returned ${response.status}`);
            return [];
        }

        const data = await response.json();
        const docs = data.response?.docs || [];
        
        console.log(`BASE found ${docs.length} documents`);
        
        const papers: SemanticScholarPaper[] = docs.map((doc: any, index: number) => {
            const year = doc.dcyear ? parseInt(doc.dcyear[0]) : undefined;
            const authors = doc.dcauthor?.map((name: string) => ({ name })) || [];
            
            return {
                paperId: `base-${doc.dcdoi?.[0] || index}`,
                title: doc.dctitle?.[0] || 'Untitled',
                abstract: doc.dcabstract?.[0] || doc.dcdescription?.[0],
                year: year,
                authors: authors,
                venue: doc.dcsource?.[0] || 'BASE',
                citationCount: 0,
                url: doc.dclink?.[0],
                externalIds: {
                    DOI: doc.dcdoi?.[0]
                },
                isOpenAccess: true,
                _source: 'BASE' as const
            };
        });
        
        return papers;
    } catch (error) {
        console.error('BASE search error:', error);
        return [];
    }
}

/**
 * Search for specific foundational papers based on query keywords
 * These are important papers that should be included when relevant
 */
async function searchFoundationalPapers(query: string, headers: Record<string, string>): Promise<SemanticScholarPaper[]> {
    const foundationalPapers: Array<{ doi?: string; title: string; keywords: string[] }> = [
        {
            doi: '10.2307/40981120',
            title: 'Can one laptop per child save the world\'s poor',
            keywords: ['laptop', 'education', 'developing', 'children', 'technology', 'olpc']
        },
        {
            title: 'Intelligence unleashed argument AI education',
            keywords: ['ai', 'education', 'intelligence', 'learning', 'artificial']
        },
        {
            title: 'offline learning resource constrained',
            keywords: ['offline', 'constrained', 'resource', 'education']
        }
    ];
    
    const papers: SemanticScholarPaper[] = [];
    const queryLower = query.toLowerCase();
    
    for (const foundational of foundationalPapers) {
        // Check if query matches this foundational paper's keywords
        const matchCount = foundational.keywords.filter(kw => queryLower.includes(kw)).length;
        
        if (matchCount >= 2) {
            // This foundational paper is relevant
            if (foundational.doi) {
                const paper = await findPaperByDOI(foundational.doi, headers);
                if (paper) {
                    papers.push(paper);
                    console.log(`Added foundational paper: "${paper.title}"`);
                }
            } else {
                // Search by title
                const searchUrl = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(foundational.title)}&limit=1&fields=paperId,title,abstract,year,authors,venue,citationCount,referenceCount,isOpenAccess,externalIds`;
                
                try {
                    const response = await fetch(searchUrl, { headers });
                    if (response.ok) {
                        const data = await response.json();
                        if (data.data && data.data.length > 0) {
                            papers.push(data.data[0]);
                            console.log(`Added foundational paper: "${data.data[0].title}"`);
                        }
                    }
                } catch (error) {
                    console.error('Error searching foundational paper:', error);
                }
            }
            
            await new Promise(resolve => setTimeout(resolve, 200));
        }
    }
    
    return papers;
}

/**
 * Search CrossRef for papers - great for finding older papers and book chapters
 * CrossRef has 100M+ works and is free to use
 */
async function searchCrossRef(query: string, limit: number = 10): Promise<SemanticScholarPaper[]> {
    try {
        // CrossRef API doesn't require authentication for basic usage
        const searchUrl = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=${limit}&select=DOI,title,author,published,container-title,is-referenced-by-count,abstract,URL`;
        
        const response = await fetch(searchUrl, {
            headers: {
                'User-Agent': 'ResearchGraphBot/1.0 (mailto:research@kowari.app)',
            }
        });

        if (!response.ok) {
            console.log(`CrossRef API returned ${response.status}`);
            return [];
        }

        const data: CrossRefResponse = await response.json();
        const works = data.message.items || [];
        
        console.log(`CrossRef found ${works.length} works`);
        
        // Convert CrossRef works to our paper format
        const papers: SemanticScholarPaper[] = works.map(work => {
            const year = work.published?.['date-parts']?.[0]?.[0];
            const authors = work.author?.map(a => ({
                name: `${a.given || ''} ${a.family || ''}`.trim()
            })) || [];
            
            return {
                paperId: work.DOI.replace(/\//g, '-'), // Use DOI as ID
                title: work.title?.[0] || 'Untitled',
                abstract: work.abstract,
                year: year,
                authors: authors,
                venue: work['container-title']?.[0],
                citationCount: work['is-referenced-by-count'],
                url: work.URL || `https://doi.org/${work.DOI}`,
                externalIds: {
                    DOI: work.DOI
                },
                _source: 'CrossRef' as const
            };
        });
        
        return papers;
    } catch (error) {
        console.error('CrossRef search error:', error);
        return [];
    }
}

/**
 * Try to find a paper in Semantic Scholar by its DOI
 * This links CrossRef papers to Semantic Scholar for better metadata
 */
async function findPaperByDOI(doi: string, headers: Record<string, string>): Promise<SemanticScholarPaper | null> {
    try {
        // Semantic Scholar can look up papers by DOI
        const searchUrl = `https://api.semanticscholar.org/graph/v1/paper/DOI:${doi}?fields=paperId,title,abstract,year,authors,venue,citationCount,referenceCount,isOpenAccess,externalIds`;
        
        const response = await fetch(searchUrl, { headers });
        if (response.ok) {
            const paper = await response.json();
            return paper;
        }
        return null;
    } catch (error) {
        return null;
    }
}

/**
 * Use Tavily web search to find relevant academic papers first (if available)
 * This provides better context understanding than direct Semantic Scholar search
 * Falls back gracefully if Tavily is not available
 */
async function findRelevantPapersWithTavily(query: string): Promise<{
    paperTitles: string[]
    keywords: string[]
    enhancedQuery: string
    tavilyUsed: boolean
}> {
    // Check if Tavily API key is available
    const tavilyKey = process.env.TAVILY_API_KEY;
    if (!tavilyKey) {
        console.log('Tavily API key not available, using direct Semantic Scholar search');
        return {
            paperTitles: [],
            keywords: [],
            enhancedQuery: query,
            tavilyUsed: false
        };
    }

    try {
        // Search for academic papers and research about the topic
        const searchResults = await searchTavily({
            query: `academic research papers about: ${query}`,
            search_depth: 'advanced',
            max_results: 8,
            include_answer: true,
            include_domains: [
                'scholar.google.com',
                'semanticscholar.org', 
                'arxiv.org',
                'researchgate.net',
                'ieee.org',
                'acm.org',
                'sciencedirect.com',
                'springer.com'
            ]
        });

        const paperTitles: string[] = [];
        const keywords = new Set<string>();

        // Extract paper titles and keywords from search results
        for (const result of searchResults.results) {
            // Extract potential paper titles from content
            const titleMatches = result.content.match(/"([^"]{20,150})"/g);
            if (titleMatches) {
                paperTitles.push(...titleMatches.map(m => m.replace(/"/g, '')));
            }
            
            // Also use the result title if it looks like a paper title
            if (result.title && result.title.length > 20 && !result.title.includes('|')) {
                paperTitles.push(result.title);
            }

            // Extract keywords from the content
            const words = result.content
                .toLowerCase()
                .split(/\W+/)
                .filter(w => w.length > 4 && !['about', 'research', 'paper', 'study', 'article'].includes(w));
            
            words.slice(0, 10).forEach(w => keywords.add(w));
        }

        // Create an enhanced query from the original query + top keywords
        const keywordArray = Array.from(keywords).slice(0, 5);
        const enhancedQuery = `${query} ${keywordArray.join(' ')}`;

        console.log(`Tavily found ${paperTitles.length} potential papers`);
        return {
            paperTitles: paperTitles.slice(0, 10), // Top 10 potential papers
            keywords: keywordArray,
            enhancedQuery,
            tavilyUsed: true
        };
    } catch (error) {
        console.error('Tavily search failed, falling back to direct search:', error);
        // Fallback to just using the original query
        return {
            paperTitles: [],
            keywords: [],
            enhancedQuery: query,
            tavilyUsed: false
        };
    }
}

/**
 * Search Semantic Scholar for papers by title with multiple strategies
 * Uses fuzzy matching and extracts key terms if exact match fails
 */
async function searchPapersByTitle(
    titles: string[],
    headers: Record<string, string>
): Promise<SemanticScholarPaper[]> {
    const papers: SemanticScholarPaper[] = [];
    const foundIds = new Set<string>();
    
    for (const title of titles.slice(0, 8)) { // Try more titles
        if (papers.length >= 5) break; // Stop after finding 5 papers
        
        try {
            // Strategy 1: Exact title search
            let searchUrl = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(title)}&limit=3&fields=paperId,title,abstract,year,authors,venue,citationCount,referenceCount,isOpenAccess,externalIds`;
            
            const response = await fetch(searchUrl, { headers });
            if (response.ok) {
                const data = await response.json();
                if (data.data && data.data.length > 0) {
                    for (const paper of data.data) {
                        if (!foundIds.has(paper.paperId)) {
                            papers.push(paper);
                            foundIds.add(paper.paperId);
                            console.log(`Found: "${paper.title}" (${paper.year})`);
                        }
                    }
                }
            }
            
            // Strategy 2: If exact didn't work, try key terms from title
            if (!foundIds.size || foundIds.size < 2) {
                const keyTerms = title
                    .toLowerCase()
                    .replace(/[^\w\s]/g, ' ')
                    .split(/\s+/)
                    .filter(w => w.length > 4 && !['about', 'using', 'based', 'their'].includes(w))
                    .slice(0, 5)
                    .join(' ');
                
                if (keyTerms) {
                    searchUrl = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(keyTerms)}&limit=2&fields=paperId,title,abstract,year,authors,venue,citationCount,referenceCount,isOpenAccess,externalIds`;
                    
                    const response2 = await fetch(searchUrl, { headers });
                    if (response2.ok) {
                        const data2 = await response2.json();
                        if (data2.data) {
                            for (const paper of data2.data) {
                                if (!foundIds.has(paper.paperId)) {
                                    papers.push(paper);
                                    foundIds.add(paper.paperId);
                                }
                            }
                        }
                    }
                }
            }
            
            // Small delay to respect rate limits
            await new Promise(resolve => setTimeout(resolve, 250));
        } catch (error) {
            console.error(`Failed to search for paper: ${title}`, error);
        }
    }
    
    console.log(`Successfully matched ${papers.length} papers from web search`);
    return papers;
}

/**
 * Create smart search queries that preserve important context
 * Better than the old approach that just removed stop words
 */
function createSmartSearchQueries(query: string): string[] {
    // Keep the full query as primary
    const queries = [query];
    
    // Extract key phrases (noun phrases that are likely important)
    const words = query.toLowerCase().split(/\s+/);
    
    // Identify important domain-specific terms
    const importantTerms = [
        'learning', 'education', 'model', 'language', 'curriculum', 
        'offline', 'resource', 'constrained', 'teaching', 'training',
        'neural', 'machine', 'deep', 'artificial', 'intelligence',
        'student', 'school', 'classroom', 'academic', 'research',
        'developing', 'countries', 'technology', 'digital'
    ];
    
    // Extract important terms from the query
    const keyTerms = words.filter(w => 
        importantTerms.some(term => w.includes(term) || term.includes(w))
    );
    
    // Create variations with key terms
    if (keyTerms.length >= 3) {
        queries.push(keyTerms.join(' '));
    }
    
    // Add domain-specific searches
    if (query.toLowerCase().includes('education') || query.toLowerCase().includes('learning')) {
        queries.push(`education technology ${keyTerms.slice(0, 2).join(' ')}`);
        queries.push(`e-learning ${keyTerms.slice(0, 2).join(' ')}`);
        
        // Add searches for foundational papers (older but important)
        if (query.toLowerCase().includes('offline') || query.toLowerCase().includes('constrained')) {
            queries.push('education technology developing countries');
            queries.push('one laptop per child');
            queries.push('offline education technology');
        }
    }
    
    // Add AI/ML specific searches
    if (query.toLowerCase().includes('language model') || query.toLowerCase().includes('llm')) {
        queries.push('large language models education applications');
        queries.push('AI education personalized learning');
    }
    
    return queries;
}

/**
 * Public action to search papers - no authentication required
 * Used by the Explore feature on the landing page
 */
export const searchPapers = action({
    args: {
        query: v.string(),
        maxDepth: v.optional(v.number()),
        maxPapersPerLevel: v.optional(v.number())
    },
    handler: async (ctx, args) => {
        const { query, maxPapersPerLevel = 10 } = args;

        if (!query) {
            throw new Error("Query is required");
        }

        const apiKey = process.env.SEMANTIC_API_KEY;
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };
        if (apiKey) {
            headers['x-api-key'] = apiKey;
        }

        let seedPapers: SemanticScholarPaper[] = [];
        let usedQuery = query;

        // Step 1: Try Tavily for enhanced context (optional, graceful fallback)
        console.log('Step 1: Attempting to use web search for better context...');
        const { paperTitles, keywords, enhancedQuery, tavilyUsed } = await findRelevantPapersWithTavily(query);
        
        // Step 2: Search for papers by title if we found any from web search
        if (paperTitles.length > 0) {
            console.log(`Step 2: Found ${paperTitles.length} potential papers from web search, searching Semantic Scholar...`);
            seedPapers = await searchPapersByTitle(paperTitles, headers);
        }

        // Step 3: Direct Semantic Scholar search with multiple strategies
        console.log(`Step 3: Searching Semantic Scholar directly (found ${seedPapers.length} papers so far)...`);
        
        // Create smart queries that preserve context
        const searchQueries = createSmartSearchQueries(tavilyUsed ? enhancedQuery : query);
        const existingIds = new Set(seedPapers.map(p => p.paperId));
        
        // Try ALL queries, not just the first successful one
        for (const searchQuery of searchQueries) {
            if (seedPapers.length >= maxPapersPerLevel) break;
            
            const searchUrl = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(searchQuery)}&limit=${maxPapersPerLevel}&fields=paperId,title,abstract,year,authors,venue,citationCount,referenceCount,isOpenAccess,externalIds`;

            try {
                const searchResponse = await fetch(searchUrl, { headers });
                if (searchResponse.ok) {
                    const searchData = await searchResponse.json();
                    const foundPapers = searchData.data || [];
                    
                    console.log(`Query "${searchQuery}" found ${foundPapers.length} papers`);
                    
                    // Add papers that aren't already in our list
                    for (const paper of foundPapers) {
                        if (!existingIds.has(paper.paperId) && seedPapers.length < maxPapersPerLevel) {
                            seedPapers.push(paper);
                            existingIds.add(paper.paperId);
                        }
                    }
                    
                    if (foundPapers.length > 0) {
                        usedQuery = searchQuery;
                    }
                }
                
                // Small delay between queries
                await new Promise(resolve => setTimeout(resolve, 200));
            } catch (error) {
                console.error(`Error with query "${searchQuery}":`, error);
                continue;
            }
        }
        
        console.log(`Total seed papers collected: ${seedPapers.length}`);

        // Step 3.5: Search for known foundational papers relevant to the query
        if (seedPapers.length < 8) {
            console.log(`Step 3.5: Checking for relevant foundational papers...`);
            const foundational = await searchFoundationalPapers(query, headers);
            
            for (const paper of foundational) {
                if (!existingIds.has(paper.paperId)) {
                    seedPapers.push(paper);
                    existingIds.add(paper.paperId);
                }
            }
        }

        // Step 4: Try CrossRef for papers Semantic Scholar might not have
        // Especially useful for older papers, book chapters, and reports
        if (seedPapers.length < 5) {
            console.log(`Step 4: Searching CrossRef for additional papers (foundational works)...`);
            
            try {
                const crossRefPapers = await searchCrossRef(query, 10);
                console.log(`CrossRef returned ${crossRefPapers.length} papers`);
                
                // Try to enrich CrossRef papers with Semantic Scholar data
                for (const crossRefPaper of crossRefPapers) {
                    if (seedPapers.length >= maxPapersPerLevel) break;
                    
                    const doi = crossRefPaper.externalIds?.DOI;
                    if (doi && !existingIds.has(crossRefPaper.paperId)) {
                        // Try to find in Semantic Scholar by DOI
                        const semanticPaper = await findPaperByDOI(doi, headers);
                        
                        if (semanticPaper) {
                            // Use Semantic Scholar version (better metadata)
                            if (!existingIds.has(semanticPaper.paperId)) {
                                seedPapers.push(semanticPaper);
                                existingIds.add(semanticPaper.paperId);
                                console.log(`Enriched with Semantic Scholar: "${semanticPaper.title}"`);
                            }
                        } else {
                            // Use CrossRef version (still valuable!)
                            seedPapers.push(crossRefPaper);
                            existingIds.add(crossRefPaper.paperId);
                            console.log(`Added from CrossRef: "${crossRefPaper.title}"`);
                        }
                        
                        // Small delay
                        await new Promise(resolve => setTimeout(resolve, 200));
                    }
                }
            } catch (error) {
                console.error('CrossRef integration error:', error);
            }
        }

        // Step 5: Search arXiv for STEM papers (especially recent preprints)
        if (seedPapers.length < 8) {
            console.log(`Step 5: Searching arXiv for STEM papers and preprints...`);
            
            try {
                const arxivPapers = await searchArxiv(query, 5);
                console.log(`arXiv returned ${arxivPapers.length} papers`);
                
                for (const arxivPaper of arxivPapers) {
                    if (!existingIds.has(arxivPaper.paperId) && seedPapers.length < maxPapersPerLevel) {
                        seedPapers.push(arxivPaper);
                        existingIds.add(arxivPaper.paperId);
                        console.log(`Added from arXiv: "${arxivPaper.title}"`);
                    }
                }
            } catch (error) {
                console.error('arXiv integration error:', error);
            }
        }

        // Step 6: Search CORE for open access papers
        if (seedPapers.length < 10) {
            console.log(`Step 6: Searching CORE for open access papers...`);
            
            try {
                const corePapers = await searchCORE(query, 5);
                console.log(`CORE returned ${corePapers.length} papers`);
                
                for (const corePaper of corePapers) {
                    if (!existingIds.has(corePaper.paperId) && seedPapers.length < maxPapersPerLevel) {
                        seedPapers.push(corePaper);
                        existingIds.add(corePaper.paperId);
                        console.log(`Added from CORE: "${corePaper.title}"`);
                    }
                }
            } catch (error) {
                console.error('CORE integration error:', error);
            }
        }

        // Step 7: Search OpenAlex for additional coverage
        if (seedPapers.length < 12) {
            console.log(`Step 7: Searching OpenAlex for additional papers...`);
            
            try {
                const openAlexPapers = await searchOpenAlex(query, 5);
                console.log(`OpenAlex returned ${openAlexPapers.length} papers`);
                
                for (const openAlexPaper of openAlexPapers) {
                    if (!existingIds.has(openAlexPaper.paperId) && seedPapers.length < maxPapersPerLevel) {
                        seedPapers.push(openAlexPaper);
                        existingIds.add(openAlexPaper.paperId);
                        console.log(`Added from OpenAlex: "${openAlexPaper.title}"`);
                    }
                }
            } catch (error) {
                console.error('OpenAlex integration error:', error);
            }
        }

        // Step 8: Search PubMed for medical/life sciences papers (if relevant)
        const isBiomedical = query.toLowerCase().match(/medic|health|biolog|disease|treatment|clinical|patient|drug|gene|protein|cell/);
        if (isBiomedical && seedPapers.length < 15) {
            console.log(`Step 8: Searching PubMed for biomedical papers...`);
            
            try {
                const pubmedPapers = await searchPubMed(query, 5);
                console.log(`PubMed returned ${pubmedPapers.length} papers`);
                
                for (const pubmedPaper of pubmedPapers) {
                    if (!existingIds.has(pubmedPaper.paperId) && seedPapers.length < maxPapersPerLevel) {
                        seedPapers.push(pubmedPaper);
                        existingIds.add(pubmedPaper.paperId);
                        console.log(`Added from PubMed: "${pubmedPaper.title}"`);
                    }
                }
            } catch (error) {
                console.error('PubMed integration error:', error);
            }
        }

        // Step 9: Search BASE for additional academic coverage
        if (seedPapers.length < 15) {
            console.log(`Step 9: Searching BASE for additional documents...`);
            
            try {
                const basePapers = await searchBASE(query, 3);
                console.log(`BASE returned ${basePapers.length} papers`);
                
                for (const basePaper of basePapers) {
                    if (!existingIds.has(basePaper.paperId) && seedPapers.length < maxPapersPerLevel) {
                        seedPapers.push(basePaper);
                        existingIds.add(basePaper.paperId);
                        console.log(`Added from BASE: "${basePaper.title}"`);
                    }
                }
            } catch (error) {
                console.error('BASE integration error:', error);
            }
        }

        console.log(`Final seed papers count: ${seedPapers.length}`);

        if (seedPapers.length === 0) {
            return {
                nodes: [],
                edges: [],
                message: 'No papers found in Semantic Scholar for this query. This topic might be very new or use different terminology in academic literature.',
                originalQuery: query,
                triedQueries: searchQueries,
                suggestion: 'Try: (1) Using established academic terms, (2) Breaking down into smaller concepts like just "large language models education", or (3) Searching for related topics.',
                seedCount: 0
            };
        }

        console.log(`✓ Found ${seedPapers.length} seed papers, now expanding with citations/references...`);

        // Build graph
        const nodes: GraphNode[] = [];
        const edges: GraphEdge[] = [];
        const processedPaperIds = new Set<string>();

        // Add seed papers as nodes
        for (const paper of seedPapers) {
            if (!processedPaperIds.has(paper.paperId)) {
                const paperUrl = paper.url || `https://www.semanticscholar.org/paper/${paper.paperId}`;

                nodes.push({
                    paperId: paper.paperId,
                    title: paper.title,
                    abstract: paper.abstract,
                    year: paper.year,
                    authors: paper.authors?.map(a => a.name),
                    venue: paper.venue,
                    citationCount: paper.citationCount,
                    url: paperUrl,
                    isSeed: true,
                    source: paper._source || 'Semantic Scholar',
                    sourceMetadata: {
                        doi: paper.externalIds?.DOI,
                        openAccessPdf: paper.url,
                        isPeerReviewed: true
                    }
                });
                processedPaperIds.add(paper.paperId);
            }
        }

        // Step 4: Fetch citations and references to build connected graph
        // Expand more papers for better connectivity
        const papersToExpand = seedPapers.slice(0, Math.min(5, seedPapers.length));
        console.log(`Expanding ${papersToExpand.length} seed papers with citations/references...`);

        for (const seedPaper of papersToExpand) {
            // Small delay
            await new Promise(resolve => setTimeout(resolve, 200));

            try {
                // Fetch citations (papers that cite this seed paper)
                const citationsResponse = await fetch(
                    `https://api.semanticscholar.org/graph/v1/paper/${seedPaper.paperId}/citations?limit=8&fields=paperId,title,abstract,year,authors,venue,citationCount,url`,
                    { headers }
                );

                if (citationsResponse.ok) {
                    const citationsData = await citationsResponse.json();
                    const citations = citationsData.data || [];
                    console.log(`Found ${citations.length} citations for "${seedPaper.title.substring(0, 50)}..."`);

                    for (const citation of citations) {
                        const citingPaper = citation.citingPaper;
                        if (citingPaper && !processedPaperIds.has(citingPaper.paperId)) {
                            const paperUrl = citingPaper.url || `https://www.semanticscholar.org/paper/${citingPaper.paperId}`;

                            nodes.push({
                                paperId: citingPaper.paperId,
                                title: citingPaper.title,
                                abstract: citingPaper.abstract,
                                year: citingPaper.year,
                                authors: citingPaper.authors?.map((a: any) => a.name),
                                venue: citingPaper.venue,
                                citationCount: citingPaper.citationCount,
                                url: paperUrl,
                                isSeed: false,
                                source: 'Semantic Scholar',
                                sourceMetadata: {
                                    doi: citingPaper.externalIds?.DOI
                                }
                            });
                            processedPaperIds.add(citingPaper.paperId);

                            edges.push({
                                source: citingPaper.paperId,
                                target: seedPaper.paperId,
                                type: 'citation'
                            });
                        }
                    }
                } else {
                    console.log(`Failed to fetch citations for ${seedPaper.paperId}: ${citationsResponse.status}`);
                }

                // Small delay
                await new Promise(resolve => setTimeout(resolve, 200));

                // Fetch references (papers that this seed paper cites)
                const referencesResponse = await fetch(
                    `https://api.semanticscholar.org/graph/v1/paper/${seedPaper.paperId}/references?limit=8&fields=paperId,title,abstract,year,authors,venue,citationCount,url`,
                    { headers }
                );

                if (referencesResponse.ok) {
                    const referencesData = await referencesResponse.json();
                    const references = referencesData.data || [];
                    console.log(`Found ${references.length} references for "${seedPaper.title.substring(0, 50)}..."`);

                    for (const reference of references) {
                        const citedPaper = reference.citedPaper;
                        if (citedPaper && !processedPaperIds.has(citedPaper.paperId)) {
                            const paperUrl = citedPaper.url || `https://www.semanticscholar.org/paper/${citedPaper.paperId}`;

                            nodes.push({
                                paperId: citedPaper.paperId,
                                title: citedPaper.title,
                                abstract: citedPaper.abstract,
                                year: citedPaper.year,
                                authors: citedPaper.authors?.map((a: any) => a.name),
                                venue: citedPaper.venue,
                                citationCount: citedPaper.citationCount,
                                url: paperUrl,
                                isSeed: false,
                                source: 'Semantic Scholar',
                                sourceMetadata: {
                                    doi: citedPaper.externalIds?.DOI
                                }
                            });
                            processedPaperIds.add(citedPaper.paperId);

                            edges.push({
                                source: seedPaper.paperId,
                                target: citedPaper.paperId,
                                type: 'reference'
                            });
                        }
                    }
                }
            } catch (error) {
                console.error(`Error fetching relations for paper ${seedPaper.paperId}:`, error);
            }
        }

        console.log(`\n=== Graph Summary ===`);
        console.log(`Total nodes: ${nodes.length}`);
        console.log(`Total edges: ${edges.length}`);
        console.log(`Seed papers: ${seedPapers.length}`);
        console.log(`Connected graph: ${edges.length > 0 ? 'Yes ✓' : 'No (only seed papers)'}`);

        return {
            nodes,
            edges,
            seedCount: seedPapers.length
        };
    }
});
