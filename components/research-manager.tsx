"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Search, ExternalLink, BookOpen, Globe } from "lucide-react"
import { useQuery, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

interface ResearchItem {
  id: string
  title: string
  url: string
  content: string
  source_type: 'web' | 'academic' | 'manual'
  notes?: string
  created_at: string
}

interface ResearchManagerProps {
  projectId: Id<"projects">
}

export default function ResearchManager({ projectId }: ResearchManagerProps) {
  const sessions = useQuery(api.research.getSessions, { projectId })
  const performResearchAction = useAction(api.research.performResearch)

  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sessionName, setSessionName] = useState('')
  const [searching, setSearching] = useState(false)

  const performResearch = async () => {
    if (!searchQuery.trim()) return

    setSearching(true)
    try {
      await performResearchAction({
        projectId,
        query: searchQuery,
        sessionName: sessionName || `Research: ${searchQuery}`
      })

      setSearchQuery('')
      setSessionName('')
      setIsSearchDialogOpen(false)
    } catch (error) {
      console.error('Error performing research:', error)
    } finally {
      setSearching(false)
    }
  }

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'web': return <Globe className="h-4 w-4" />
      case 'academic': return <BookOpen className="h-4 w-4" />
      default: return <Search className="h-4 w-4" />
    }
  }

  const getSourceColor = (sourceType: string) => {
    switch (sourceType) {
      case 'web': return 'bg-blue-100 text-blue-800'
      case 'academic': return 'bg-purple-100 text-purple-800'
      case 'manual': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Research Library</h3>
        <Dialog open={isSearchDialogOpen} onOpenChange={setIsSearchDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Search className="h-4 w-4 mr-2" />
              AI Research
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start Research Session</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Session Name (Optional)</label>
                <Input
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  placeholder="e.g., Literature Review, Market Analysis..."
                />
              </div>
              <div>
                <label className="text-sm font-medium">Research Query</label>
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="What would you like to research?"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={performResearch} className="flex-1" disabled={searching}>
                  {searching ? "Searching..." : "Start Research"}
                </Button>
                <Button variant="outline" onClick={() => setIsSearchDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {sessions === undefined ? (
        <div className="text-center py-8 text-gray-500">Loading research sessions...</div>
      ) : sessions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">Research Assistant</h3>
            <p className="text-gray-500 mb-4">
              Use our AI research agent to find relevant sources and citations for your project
            </p>
            <Button onClick={() => setIsSearchDialogOpen(true)}>
              <Search className="h-4 w-4 mr-2" />
              Start Research Session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <Card key={session._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{session.session_name || "Untitled Session"}</CardTitle>
                  <Badge variant="outline">
                    {session.research_items?.length || 0} results
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">Query: "{session.query}"</p>
                <p className="text-xs text-gray-500">
                  {session.created_at ? new Date(session.created_at).toLocaleDateString() : 'Unknown date'}
                </p>
              </CardHeader>
              <CardContent>
                {session.research_items && session.research_items.length > 0 ? (
                  <div className="space-y-3">
                    {session.research_items.map((item: any) => (
                      <div key={item._id || item.id} className="border rounded-lg p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getSourceIcon(item.source_type)}
                            <h4 className="font-medium text-sm">{item.title}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getSourceColor(item.source_type)}>
                              {item.source_type}
                            </Badge>
                            {item.url && (
                              <Button variant="ghost" size="sm" asChild>
                                <a href={item.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {item.content}
                        </p>
                        {item.notes && (
                          <p className="text-sm text-blue-600 mt-2 italic">
                            Note: {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No research items found</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
