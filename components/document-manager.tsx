
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { FileText, Plus, Search, MoreVertical, Edit, Share, Download, Clock, User } from "lucide-react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

interface Document {
  id: Id<"documents">
  title: string
  doc_type: string
  content?: any
  created_at?: string
  updated_at?: number
  project_id?: Id<"projects">
}

interface DocumentManagerProps {
  projectId: Id<"projects">
  documents: Document[]
  onOpenDocument: (doc: Document) => void
  onGenerateDocuments?: () => void
  isGenerating?: boolean
}

export default function DocumentManager({ projectId, documents = [], onOpenDocument, onGenerateDocuments, isGenerating = false }: DocumentManagerProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newDocTitle, setNewDocTitle] = useState("")
  const [newDocType, setNewDocType] = useState("document")

  const createDocumentMutation = useMutation(api.documents.createDocument)

  const getTypeIcon = (type: string) => {
    return <FileText className="h-4 w-4" />
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'prd': return 'bg-blue-100 text-blue-800'
      case 'technical_spec': return 'bg-green-100 text-green-800'
      case 'thesis': return 'bg-purple-100 text-purple-800'
      case 'business_plan': return 'bg-orange-100 text-orange-800'
      case 'research_plan': return 'bg-red-100 text-red-800'
      case 'test_plan': return 'bg-indigo-100 text-indigo-800'
      case 'market_research': return 'bg-pink-100 text-pink-800'
      case 'whiteboard': return 'bg-cyan-100 text-cyan-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDocType = (docType: string) => {
    return docType.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  const createDocument = async () => {
    if (newDocTitle.trim()) {
      try {
        const result = await createDocumentMutation({
          projectId,
          title: newDocTitle,
          docType: newDocType,
          content: { title: newDocTitle, sections: [{ heading: 'Introduction', content: 'Start writing here...' }] }
        });

        setNewDocTitle("")
        setIsCreateDialogOpen(false)
        // onOpenDocument(result.document) // Need to map or cast (result.document is from backend)
        // Ideally we wait for reactive update or cast it.
      } catch (error) {
        console.error('Error creating document:', error)
      }
    }
  }

  const filteredDocuments = documents.filter((doc) => {
    const title = doc.title || formatDocType(doc.doc_type)
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.doc_type.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === "all" || doc.doc_type === filterType
    return matchesSearch && matchesFilter
  })

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Project Documents</h3>
        <div className="flex gap-2">
          {onGenerateDocuments && (
            <Button
              onClick={onGenerateDocuments}
              variant="outline"
              disabled={isGenerating}
            >
              <Plus className="h-4 w-4 mr-2" />
              {isGenerating ? 'Generating...' : 'Generate Documents'}
            </Button>
          )}
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Document
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Document</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Document Title</label>
                  <Input
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    placeholder="Enter document title..."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Document Type</label>
                  <select
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value)}
                    className="w-full p-2 border rounded"
                  >
                    <option value="document">General Document</option>
                    <option value="prd">PRD</option>
                    <option value="technical_spec">Technical Spec</option>
                    <option value="test_plan">Test Plan</option>
                    <option value="whiteboard">Whiteboard</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={createDocument} className="flex-1">
                    Create
                  </Button>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 border rounded">
          <option value="all">All Types</option>
          <option value="prd">PRD</option>
          <option value="technical_spec">Technical Spec</option>
          <option value="thesis">Thesis</option>
          <option value="business_plan">Business Plan</option>
          <option value="research_plan">Research Plan</option>
          <option value="test_plan">Test Plan</option>
          <option value="market_research">Market Research</option>
          <option value="whiteboard">Whiteboard</option>
        </select>
      </div>

      {/* Documents Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocuments.map((doc) => (
          <Card key={doc.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getTypeIcon(doc.doc_type)}
                  <CardTitle className="text-base">{doc.title || formatDocType(doc.doc_type)}</CardTitle>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
              <Badge className={getTypeColor(doc.doc_type)}>{formatDocType(doc.doc_type)}</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="h-3 w-3" />
                  <span>{doc.updated_at ? new Date(doc.updated_at).toLocaleDateString() : 'Unknown'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="h-3 w-3" />
                  <span>Created: {doc.created_at ? new Date(doc.created_at).toLocaleDateString() : 'Unknown'}</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" onClick={() => onOpenDocument(doc)} className="flex-1">
                    <Edit className="h-3 w-3 mr-1" />
                    Open
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDocuments.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">No documents found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm ? "Try adjusting your search terms" : "Create your first document to get started"}
            </p>
            <div className="flex gap-2 justify-center">
              {onGenerateDocuments && (
                <Button
                  onClick={onGenerateDocuments}
                  variant="outline"
                  disabled={isGenerating}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {isGenerating ? 'Generating...' : 'Generate Documents'}
                </Button>
              )}
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Document
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
