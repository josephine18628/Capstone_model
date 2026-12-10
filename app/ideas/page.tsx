"use client"


import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LayoutGrid, List, MessageCircle, RefreshCw, Search, X, ArrowLeft, ExternalLink, BookOpen, TrendingUp, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

interface Idea {
  _id: Id<"ideas">
  title: string
  category: string
  major?: string | null
  complexity?: string | null
  description?: string | null
  validationscore?: number | null
  created_at?: string
  tavily?: any
  // UI mapped fields
  year?: number
  marketInsights?: string | null
  relevantSources?: any[]
  sources?: {
    web?: any[]
    capstones?: any[]
  }
}

type ViewMode = 'card' | 'pill'

// Color palette for cards (pastel colors matching the image)
const getCardColor = (index: number): { bg: string; border: string; tag: string } => {
  const colors = [
    { bg: 'bg-green-50', border: 'border-green-200', tag: 'bg-green-500' },
    { bg: 'bg-yellow-50', border: 'border-yellow-200', tag: 'bg-yellow-500' },
    { bg: 'bg-gray-50', border: 'border-gray-200', tag: 'bg-gray-500' },
    { bg: 'bg-pink-50', border: 'border-pink-200', tag: 'bg-pink-500' },
    { bg: 'bg-purple-50', border: 'border-purple-200', tag: 'bg-purple-500' },
    { bg: 'bg-blue-50', border: 'border-blue-200', tag: 'bg-blue-500' },
    { bg: 'bg-indigo-50', border: 'border-indigo-200', tag: 'bg-indigo-500' },
  ]
  return colors[index % colors.length]
}

export default function IdeasPage() {
  const router = useRouter()
  const ideasRaw = useQuery(api.ideas.list)

  const ideas = useMemo(() => {
    return (ideasRaw || []).map((idea: any) => ({
      ...idea,
      category: idea.category || 'Uncategorized',
      year: idea.tavily?.year,
      marketInsights: idea.tavily?.marketInsights,
      relevantSources: idea.tavily?.relevantSources,
      sources: idea.tavily?.sources
    })) as Idea[]
  }, [ideasRaw])

  const [filteredIdeas, setFilteredIdeas] = useState<Idea[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>('card')
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  const loading = ideasRaw === undefined

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      'Applied': 'bg-blue-100 text-blue-800 border-blue-200',
      'Thesis': 'bg-purple-100 text-purple-800 border-purple-200',
      'Entrepreneurship': 'bg-green-100 text-green-800 border-green-200',
    }
    return colors[category] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  // Effect to update filtered ideas when ideas change or filter changes
  useEffect(() => {
    if (!loading) {
      let filtered = ideas

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        filtered = filtered.filter(
          idea =>
            idea.title.toLowerCase().includes(query) ||
            (idea.description && idea.description.toLowerCase().includes(query)) ||
            (idea.major && idea.major.toLowerCase().includes(query)) ||
            (idea.category && idea.category.toLowerCase().includes(query))
        )
      }

      if (categoryFilter !== 'all') {
        filtered = filtered.filter(idea => idea.category === categoryFilter)
      }
      setFilteredIdeas(filtered)
    }
  }, [ideas, searchQuery, categoryFilter, loading])

  const handleIdeaClick = (idea: Idea) => {
    setSelectedIdea(idea)
  }

  const handleBackToList = () => {
    setSelectedIdea(null)
  }

  const handleProceedWithIdea = () => {
    if (selectedIdea) {
      router.push(`/project/new?ideaId=${selectedIdea._id}`)
    }
  }

  const fetchIdeas = () => {
    // No-op
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ideas...</p>
        </div>
      </div>
    )
  }
  // ... inside IdeasPage

  // const fetchIdeas = ... removal (already dealt with by not calling it)

  // Map ideas to match UI expectations where possible

  if (loading) {
    // ... loading UI
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ideas...</p>
        </div>
      </div>
    )
  }

  // We don't have error state from useQuery directly unless we use useQuery with error handling wrapper, 
  // but for now let's assume if it returns undefined it's loading, if null it's not found (but list returns array).

  if (!ideas) return null; // Should be handled by loading check above

  // ... render ...
  // Need to update IdeaCard and IdeaPill to use compatible interface or optional chaining

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-green-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Ideas</h1>
          <p className="text-gray-600 text-lg">Explore and manage your capstone project ideas</p>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search ideas by title, description, or major..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 bg-white border-gray-300"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[180px] bg-white border-gray-300">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Applied">Applied</SelectItem>
              <SelectItem value="Thesis">Thesis</SelectItem>
              <SelectItem value="Entrepreneurship">Entrepreneurship</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="bg-white border-gray-300">
                <LayoutGrid className="h-4 w-4 mr-2" />
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem onClick={() => setViewMode('card')}>
                <LayoutGrid className="h-4 w-4 mr-2" />
                Card View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setViewMode('pill')}>
                <List className="h-4 w-4 mr-2" />
                List View
              </DropdownMenuItem>
              {/* Refresh button removed or just reloads page */}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Content */}
        {ideas.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <p className="text-gray-500 text-lg">No ideas found. Generate some ideas to get started!</p>
          </div>
        ) : filteredIdeas.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <p className="text-gray-500 text-lg">No ideas match your search criteria.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery('')
                setCategoryFilter('all')
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIdeas.map((idea, index) => (
              <IdeaCard
                key={idea._id}
                idea={idea}
                colors={getCardColor(index)}
                onClick={() => handleIdeaClick(idea)}
                getCategoryColor={getCategoryColor}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2 bg-white rounded-xl shadow-sm p-4">
            {filteredIdeas.map((idea, index) => (
              <IdeaPill
                key={idea._id}
                idea={idea}
                onClick={() => handleIdeaClick(idea)}
                getCategoryColor={getCategoryColor}
              />
            ))}
          </div>
        )}

        {/* Results count */}
        {ideas.length > 0 && (
          <div className="mt-6 text-sm text-gray-500 text-center">
            Showing {filteredIdeas.length} of {ideas.length} ideas
          </div>
        )}
      </div>
    </div>
  )
}

function IdeaCard({
  idea,
  colors,
  onClick,
  getCategoryColor,
}: {
  idea: Idea
  colors: { bg: string; border: string; tag: string }
  onClick: () => void
  getCategoryColor: (category: string) => string
}) {
  // Safe access to nested properties that might be missing
  const commentCount = 0; // idea.sources?.web?.length || 0
  const relatedCount = 0; // idea.sources?.capstones?.length || 0

  return (
    <div
      onClick={onClick}
      className={`${colors.bg} ${colors.border} rounded-xl p-5 cursor-pointer hover:shadow-lg transition-all border-2 hover:scale-[1.02]`}
    >
      {/* Header Tag */}
      <div className="flex items-center justify-between mb-4">
        <div className={`${colors.tag} text-white text-xs font-semibold px-3 py-1 rounded-full`}>
          {idea.category}
        </div>
      </div>

      {/* Title */}
      <h3 className="font-bold text-lg mb-3 text-gray-900 line-clamp-2 min-h-[3rem]">
        {idea.title}
      </h3>

      {/* Description */}
      {idea.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-3 min-h-[3.75rem]">
          {idea.description}
        </p>
      )}

      {/* Footer Icons */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-200">
        <div className="flex items-center gap-1">
          <MessageCircle className="h-4 w-4" />
          <span className="font-medium">{commentCount}</span>
        </div>
        <div className="flex items-center gap-1">
          <BookOpen className="h-4 w-4" />
          <span className="font-medium">{relatedCount}</span>
        </div>
        {idea.validationscore !== undefined && idea.validationscore !== null && (
          <div className="flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            <span className="font-medium">{idea.validationscore}%</span>
          </div>
        )}
      </div>
    </div>
  )
}

function IdeaPill({
  idea,
  onClick,
  getCategoryColor,
}: {
  idea: Idea
  onClick: () => void
  getCategoryColor: (category: string) => string
}) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors border border-gray-200 flex items-center justify-between hover:shadow-md"
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="flex-shrink-0">
          {/* Year missing */}
        </div>
        <div className="flex-shrink-0">
          <Badge className={getCategoryColor(idea.category)} variant="outline">
            {idea.category}
          </Badge>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{idea.title}</h3>
          {idea.description && (
            <p className="text-sm text-gray-600 truncate mt-1">{idea.description}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 flex-shrink-0">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <MessageCircle className="h-4 w-4" />
          <span>0</span>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <BookOpen className="h-4 w-4" />
          <span>0</span>
        </div>
      </div>
    </div>
  )
}
