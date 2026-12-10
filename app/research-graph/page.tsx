"use client"

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import {
  ReactFlow,
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MiniMap,
  Panel,
  BackgroundVariant,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, ArrowLeft, Search, Star, ExternalLink, Users, Calendar, Quote, Filter, X, ChevronDown, ChevronUp } from 'lucide-react'

import { useQuery, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"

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
  source: string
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

interface GraphData {
  nodes: GraphNode[]
  edges: GraphEdge[]
  seedCount: number
  message?: string
  originalQuery?: string
  triedQueries?: string[]
  suggestion?: string
}

// Custom node component for seed papers (with star icon)
function SeedPaperNode({ data }: any) {
  return (
    <div className="relative">
      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg border-4 border-white">
        <div className="absolute inset-0 rounded-full flex items-center justify-center">
          <Star className="h-12 w-12 text-white fill-white" />
        </div>
      </div>
      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-40 text-center">
        <p className="text-xs font-semibold text-gray-900 line-clamp-2">{data.label}</p>
      </div>
    </div>
  )
}

// Custom node component for regular papers
function RegularPaperNode({ data }: any) {
  return (
    <div className="relative">
      <div className="w-24 h-24 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center shadow-md hover:shadow-lg transition-shadow">
        <div className="text-center px-2">
          <p className="text-[10px] font-medium text-gray-700 line-clamp-3">{data.label}</p>
        </div>
      </div>
    </div>
  )
}

const nodeTypes = {
  seed: SeedPaperNode,
  regular: RegularPaperNode,
}

export default function ResearchGraphPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const ideaId = searchParams.get('ideaId')
  const directQuery = searchParams.get('query')

  const idea = useQuery(api.ideas.getIdea, ideaId ? { ideaId } : "skip");
  const searchPapers = useAction(api.publicResearch.searchPapers);

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [graphData, setGraphData] = useState<GraphData | null>(null)
  const [selectedPaper, setSelectedPaper] = useState<GraphNode | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredPapers, setFilteredPapers] = useState<GraphNode[]>([])
  const [pageTitle, setPageTitle] = useState<string>('')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [filters, setFilters] = useState({
    sources: [] as string[],
    yearFrom: undefined as number | undefined,
    yearTo: undefined as number | undefined,
    minCitations: undefined as number | undefined,
    onlyOpenAccess: false
  })

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  // Fetch research graph when idea loads or direct query is provided
  useEffect(() => {
    if (ideaId && idea) {
      // Initial fetch based on idea title/description
      const query = idea.title + ' ' + (idea.description || '');
      setPageTitle(idea.title);
      fetchResearchGraph(query);
    } else if (ideaId && idea === null) {
      // Loaded but null means not found
      setError('Idea not found');
      setLoading(false);
    } else if (directQuery && !ideaId) {
      // Direct query from explore feature
      setPageTitle(directQuery);
      fetchResearchGraph(directQuery);
    } else if (!ideaId && !directQuery) {
      // No parameters provided
      setError('No search query or idea provided');
      setLoading(false);
    }
  }, [ideaId, idea, directQuery]);

  // Fetch research graph from Semantic Scholar (via Convex Action)
  const fetchResearchGraph = async (query: string) => {
    try {
      setLoading(true)

      // Check local cache first
      const cacheIdentifier = ideaId || query.substring(0, 50);
      const cacheKey = `research_graph_${cacheIdentifier}`
      const cachedData = localStorage.getItem(cacheKey)
      const cacheTimestamp = localStorage.getItem(`${cacheKey}_timestamp`)

      // Cache for 24 hours
      const cacheExpiry = 24 * 60 * 60 * 1000
      const now = Date.now()

      if (cachedData && cacheTimestamp) {
        const timestamp = parseInt(cacheTimestamp)
        if (now - timestamp < cacheExpiry) {
          console.log('Using cached research graph data')
          const data: GraphData = JSON.parse(cachedData)
          setGraphData(data)
          setFilteredPapers(data.nodes)
          buildFlowGraph(data)
          setLoading(false)
          return
        }
      }

      // Fetch from Convex Action
      console.log('Fetching fresh research graph data')
      const data = await searchPapers({ query, maxDepth: 2, maxPapersPerLevel: 10 });

      // Transform response to match GraphData interface logic if needed
      // The action returns { nodes, edges, seedCount, message, originalQuery, triedQueries }
      // This matches our interface mostly. 
      // Note: The Action returns nodes with types that might be slightly different?
      // Action returns `GraphNode` interface.

      // Store in cache
      if (data.nodes.length > 0) {
        localStorage.setItem(cacheKey, JSON.stringify(data))
        localStorage.setItem(`${cacheKey}_timestamp`, now.toString())
        console.log('Cached research graph data')
      }

      setGraphData(data as GraphData)
      setFilteredPapers(data.nodes as GraphNode[])

      // Convert to React Flow format
      buildFlowGraph(data as GraphData)
    } catch (err: any) {
      console.error('Error fetching research graph:', err)
      setError(err.message || 'Failed to load research graph')
    } finally {
      setLoading(false)
    }
  }

  // Build React Flow graph from data
  const buildFlowGraph = (data: GraphData) => {
    if (!data.nodes.length) return

    // Calculate layout using a simple force-directed approach
    const centerX = 500
    const centerY = 400
    const seedRadius = 200
    const regularRadius = 400

    const seedNodes = data.nodes.filter(n => n.isSeed)
    const regularNodes = data.nodes.filter(n => !n.isSeed)

    // Position seed nodes in a circle
    const flowNodes: Node[] = seedNodes.map((node, index) => {
      const angle = (index / seedNodes.length) * 2 * Math.PI
      const x = centerX + seedRadius * Math.cos(angle)
      const y = centerY + seedRadius * Math.sin(angle)

      return {
        id: node.paperId,
        type: 'seed',
        position: { x, y },
        data: {
          label: node.title,
          paper: node
        },
      }
    })

    // Position regular nodes around seed nodes
    regularNodes.forEach((node, index) => {
      const angle = (index / regularNodes.length) * 2 * Math.PI
      const x = centerX + regularRadius * Math.cos(angle)
      const y = centerY + regularRadius * Math.sin(angle)

      flowNodes.push({
        id: node.paperId,
        type: 'regular',
        position: { x, y },
        data: {
          label: node.title,
          paper: node
        },
      })
    })

    // Create edges
    const flowEdges: Edge[] = data.edges.map((edge, index) => ({
      id: `edge-${index}`,
      source: edge.source,
      target: edge.target,
      type: 'smoothstep',
      animated: edge.type === 'citation',
      style: {
        stroke: edge.type === 'citation' ? '#3b82f6' : '#9ca3af',
        strokeWidth: 2
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: edge.type === 'citation' ? '#3b82f6' : '#9ca3af',
      },
    }))

    setNodes(flowNodes)
    setEdges(flowEdges)
  }

  // Filter papers based on search and advanced filters
  useEffect(() => {
    if (!graphData) return

    let filtered = graphData.nodes;

    // Text search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(paper =>
        paper.title.toLowerCase().includes(query) ||
        paper.abstract?.toLowerCase().includes(query) ||
        paper.authors?.some(author => author.toLowerCase().includes(query))
      )
    }

    // Advanced filters
    if (filters.sources.length > 0) {
      filtered = filtered.filter(paper => filters.sources.includes(paper.source))
    }

    if (filters.yearFrom) {
      filtered = filtered.filter(paper => paper.year && paper.year >= filters.yearFrom!)
    }

    if (filters.yearTo) {
      filtered = filtered.filter(paper => paper.year && paper.year <= filters.yearTo!)
    }

    if (filters.minCitations !== undefined) {
      filtered = filtered.filter(paper => 
        paper.citationCount !== undefined && paper.citationCount >= filters.minCitations!
      )
    }

    if (filters.onlyOpenAccess) {
      filtered = filtered.filter(paper => 
        paper.source === 'CORE' || 
        paper.source === 'arXiv' || 
        paper.source === 'BASE' ||
        paper.sourceMetadata?.openAccessPdf
      )
    }

    setFilteredPapers(filtered)
  }, [searchQuery, graphData, filters])

  // Handle node click in graph
  const onNodeClick = useCallback((_: any, node: Node) => {
    const paper = node.data.paper as GraphNode
    setSelectedPaper(paper)
  }, [])

  // Handle paper click in list
  const handlePaperClick = (paper: GraphNode) => {
    setSelectedPaper(paper)

    // Highlight node in graph
    setNodes((nodes: Node[]) =>
      nodes.map(node => ({
        ...node,
        style: {
          ...node.style,
          opacity: node.id === paper.paperId ? 1 : 0.5
        }
      }))
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Building research graph...</p>
          <p className="text-gray-500 text-sm mt-2">This may take a moment</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button onClick={() => router.back()} className="w-full">Go Back</Button>
            <Button
              onClick={() => {
                // Clear cache and retry
                const cacheIdentifier = ideaId || (directQuery?.substring(0, 50) || '');
                const cacheKey = `research_graph_${cacheIdentifier}`
                const keys = Object.keys(localStorage).filter(k => k.startsWith(cacheKey))
                keys.forEach(k => localStorage.removeItem(k))
                window.location.reload()
              }}
              variant="outline"
              className="w-full"
            >
              Clear Cache & Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show message if no papers found
  if (!loading && graphData && graphData.nodes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 flex items-center justify-center p-6">
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>No Papers Found</CardTitle>
            <CardDescription>
              We couldn't find any research papers related to "{pageTitle}".
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {graphData.message && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                <p className="text-gray-700">{graphData.message}</p>
              </div>
            )}

            {graphData.triedQueries && graphData.triedQueries.length > 0 && (
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-700 mb-2">Queries we tried:</p>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {graphData.triedQueries.map((q, idx) => (
                    <li key={idx}>"{q}"</li>
                  ))}
                </ul>
              </div>
            )}

            {graphData.suggestion && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm">
                <p className="font-semibold text-green-800 mb-1">💡 Suggestion:</p>
                <p className="text-gray-700">{graphData.suggestion}</p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <Button onClick={() => router.back()} variant="outline" className="flex-1">
                Go Back
              </Button>
              <Button
                onClick={() => {
                  const cacheIdentifier = ideaId || (directQuery?.substring(0, 50) || '');
                  const cacheKey = `research_graph_${cacheIdentifier}`
                  const keys = Object.keys(localStorage).filter(k => k.startsWith(cacheKey))
                  keys.forEach(k => localStorage.removeItem(k))
                  window.location.reload()
                }}
                className="flex-1"
              >
                Clear Cache & Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{pageTitle || 'Research Graph'}</h1>
              <p className="text-sm text-gray-600">Research Graph Visualization</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {graphData && (
              <>
                <Badge variant="outline" className="text-sm">
                  <Star className="h-3 w-3 mr-1" />
                  {graphData.seedCount} Seed Papers
                </Badge>
                <Badge variant="outline" className="text-sm">
                  {graphData.nodes.length} Total Papers
                </Badge>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const cacheIdentifier = ideaId || (directQuery?.substring(0, 50) || '');
                const cacheKey = `research_graph_${cacheIdentifier}`
                const keys = Object.keys(localStorage).filter(k => k.startsWith(cacheKey))
                keys.forEach(k => localStorage.removeItem(k))
                window.location.reload()
              }}
              title="Clear cache and reload"
            >
              Clear Cache
            </Button>
          </div>
        </div>
      </div>

      {/* Three-pane layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Pane - Papers List */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200 space-y-3">
            {/* Search Box */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search papers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Advanced Filters Toggle */}
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="w-full justify-between text-xs"
              >
                <span className="flex items-center gap-2">
                  <Filter className="h-3 w-3" />
                  Advanced Filters
                </span>
                {showAdvancedFilters ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </Button>

              {/* Advanced Filters Panel */}
              {showAdvancedFilters && (
                <div className="mt-3 space-y-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  {/* Source Filter */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Data Sources</label>
                    <div className="space-y-1">
                      {['Semantic Scholar', 'CrossRef', 'arXiv', 'CORE', 'OpenAlex', 'PubMed', 'BASE'].map(source => (
                        <label key={source} className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={filters.sources.includes(source)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFilters({...filters, sources: [...filters.sources, source]})
                              } else {
                                setFilters({...filters, sources: filters.sources.filter(s => s !== source)})
                              }
                            }}
                            className="rounded"
                          />
                          <span>{source}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Year Range */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Year Range</label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="From"
                        value={filters.yearFrom || ''}
                        onChange={(e) => setFilters({...filters, yearFrom: e.target.value ? parseInt(e.target.value) : undefined})}
                        className="text-xs h-7"
                      />
                      <Input
                        type="number"
                        placeholder="To"
                        value={filters.yearTo || ''}
                        onChange={(e) => setFilters({...filters, yearTo: e.target.value ? parseInt(e.target.value) : undefined})}
                        className="text-xs h-7"
                      />
                    </div>
                  </div>

                  {/* Min Citations */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 mb-1 block">Minimum Citations</label>
                    <Input
                      type="number"
                      placeholder="e.g., 100"
                      value={filters.minCitations || ''}
                      onChange={(e) => setFilters({...filters, minCitations: e.target.value ? parseInt(e.target.value) : undefined})}
                      className="text-xs h-7"
                    />
                  </div>

                  {/* Open Access Only */}
                  <div>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={filters.onlyOpenAccess}
                        onChange={(e) => setFilters({...filters, onlyOpenAccess: e.target.checked})}
                        className="rounded"
                      />
                      <span className="font-semibold">Open Access Only</span>
                    </label>
                  </div>

                  {/* Clear Filters */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters({
                      sources: [],
                      yearFrom: undefined,
                      yearTo: undefined,
                      minCitations: undefined,
                      onlyOpenAccess: false
                    })}
                    className="w-full text-xs h-7"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear All Filters
                  </Button>
                </div>
              )}
            </div>

            <p className="text-xs text-gray-500">
              {filteredPapers.length} paper{filteredPapers.length !== 1 ? 's' : ''}
            </p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {filteredPapers.map((paper) => (
                <div
                  key={paper.paperId}
                  onClick={() => handlePaperClick(paper)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${selectedPaper?.paperId === paper.paperId
                      ? 'bg-purple-50 border-purple-300'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                >
                  <div className="flex items-start gap-2 mb-2">
                    {paper.isSeed && (
                      <Star className="h-4 w-4 text-purple-600 fill-purple-600 flex-shrink-0 mt-0.5" />
                    )}
                    <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 flex-1">
                      {paper.title}
                    </h3>
                  </div>
                  {paper.authors && paper.authors.length > 0 && (
                    <p className="text-xs text-gray-600 line-clamp-1 mb-1">
                      {paper.authors[0]}{paper.authors.length > 1 ? ' et al.' : ''}
                    </p>
                  )}
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    {paper.year && (
                      <span>{paper.year}</span>
                    )}
                    {paper.citationCount !== undefined && (
                      <span className="flex items-center gap-1">
                        <Quote className="h-3 w-3" />
                        {paper.citationCount}
                      </span>
                    )}
                  </div>
                  {/* Source Badge */}
                  {paper.source && (
                    <div className="mt-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        {paper.source}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Middle Pane - Graph Visualization */}
        <div className="flex-1 relative bg-gray-50">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.1}
            maxZoom={2}
          >
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                if (node.type === 'seed') return '#8b5cf6'
                return '#e5e7eb'
              }}
              maskColor="rgba(0, 0, 0, 0.1)"
            />
            <Panel position="top-right" className="bg-white rounded-lg shadow-md p-3 m-4">
              <div className="text-xs text-gray-600">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-br from-purple-500 to-blue-500" />
                  <span>Seed Papers</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-white border-2 border-gray-300" />
                  <span>Related Papers</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-0.5 bg-blue-500" />
                  <span>Citations</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-8 h-0.5 bg-gray-400" />
                  <span>References</span>
                </div>
              </div>
            </Panel>
          </ReactFlow>
        </div>

        {/* Right Pane - Paper Details */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          {selectedPaper ? (
            <>
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-lg font-bold text-gray-900 flex-1">
                    {selectedPaper.title}
                  </h2>
                  {selectedPaper.isSeed && (
                    <Star className="h-5 w-5 text-purple-600 fill-purple-600 flex-shrink-0 ml-2" />
                  )}
                </div>
                {selectedPaper.url && (
                  <a
                    href={selectedPaper.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                  >
                    View on Semantic Scholar
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <ScrollArea className="flex-1 p-6">
                <div className="space-y-6">
                  {selectedPaper.authors && selectedPaper.authors.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-4 w-4 text-gray-600" />
                        <h3 className="font-semibold text-gray-900">Authors</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedPaper.authors.map((author, idx) => (
                          <Badge key={idx} variant="outline">{author}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {selectedPaper.year && (
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar className="h-4 w-4 text-gray-600" />
                          <h3 className="font-semibold text-gray-900 text-sm">Year</h3>
                        </div>
                        <p className="text-gray-700">{selectedPaper.year}</p>
                      </div>
                    )}
                    {selectedPaper.citationCount !== undefined && (
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Quote className="h-4 w-4 text-gray-600" />
                          <h3 className="font-semibold text-gray-900 text-sm">Citations</h3>
                        </div>
                        <p className="text-gray-700">{selectedPaper.citationCount}</p>
                      </div>
                    )}
                  </div>

                  {selectedPaper.venue && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Venue</h3>
                      <p className="text-gray-700 text-sm">{selectedPaper.venue}</p>
                    </div>
                  )}

                  {/* Source Badge in Details */}
                  {selectedPaper.source && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Source</h3>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="bg-blue-50">
                          {selectedPaper.source}
                        </Badge>
                        {selectedPaper.sourceMetadata?.doi && (
                          <Badge variant="outline" className="bg-green-50">
                            DOI: {selectedPaper.sourceMetadata.doi.substring(0, 20)}...
                          </Badge>
                        )}
                        {selectedPaper.sourceMetadata?.isPeerReviewed && (
                          <Badge variant="outline" className="bg-purple-50">
                            Peer Reviewed
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedPaper.abstract && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Abstract</h3>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {selectedPaper.abstract}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-6 text-center">
              <div>
                <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Select a paper to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
