"use client"

import { useState, useRef, useEffect } from "react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Code,
  Link,
  ImageIcon,
  Save,
  Users,
  MessageSquare,
  Eye,
  Edit3,
} from "lucide-react"

interface Document {
  id: number
  title: string
  doc_type: string
  content: any
  created_at: string
  updated_at: string
  project_id: number
}

interface CollaborativeEditorProps {
  document: Document
  onClose?: () => void
}

interface User {
  id: string
  name: string
  color: string
  cursor: number
}

export default function CollaborativeEditor({
  document: initialDocument,
  onClose,
}: CollaborativeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const [document, setDocument] = useState<Document>(initialDocument)
  const [content, setContent] = useState("")
  const [title, setTitle] = useState("")
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(true)
  const updateDocumentMutation = useMutation(api.documents.updateDocument)
  
  const [activeUsers] = useState<User[]>([])
  
  const [comments, setComments] = useState<
    Array<{
      id: string
      user: string
      text: string
      position: number
      timestamp: string
    }>
  >([])
  const [selectedText, setSelectedText] = useState("")
  const [showCommentBox, setShowCommentBox] = useState(false)
  const [newComment, setNewComment] = useState("")

  useEffect(() => {
    if (document) {
      setTitle(document.title || formatDocType(document.doc_type))
      
      if (typeof document.content === 'string') {
        setContent(document.content)
      } else if (document.content && typeof document.content === 'object') {
        // Handle structured content (convert sections to HTML)
        if (document.content.sections) {
          const htmlContent = document.content.sections
            .map((section: any) => `<h2>${section.heading}</h2><p>${section.content}</p>`)
            .join('')
          setContent(htmlContent)
        } else {
          setContent(`<pre>${JSON.stringify(document.content, null, 2)}</pre>`)
        }
      }
      setLastSaved(new Date(document.updated_at).toLocaleString())
    }
  }, [document])

  const formatDocType = (docType: string) => {
    return docType.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  const formatButtons: Array<{
    id: string;
    icon?: any;
    label?: string;
    command?: string;
    value?: string;
    type?: string;
  }> = [
    { id: "bold", icon: Bold, label: "Bold", command: "bold" },
    { id: "italic", icon: Italic, label: "Italic", command: "italic" },
    { id: "underline", icon: Underline, label: "Underline", command: "underline" },
    { id: "separator1", type: "separator" },
    { id: "unorderedList", icon: List, label: "Bullet List", command: "insertUnorderedList" },
    { id: "orderedList", icon: ListOrdered, label: "Numbered List", command: "insertOrderedList" },
    { id: "separator2", type: "separator" },
    { id: "blockquote", icon: Quote, label: "Quote", command: "formatBlock", value: "blockquote" },
    { id: "code", icon: Code, label: "Code", command: "formatBlock", value: "pre" },
    { id: "separator3", type: "separator" },
    { id: "link", icon: Link, label: "Link", command: "createLink" },
    { id: "image", icon: ImageIcon, label: "Image", command: "insertImage" },
  ]

  const executeCommand = (command: string, value?: string | undefined) => {
    if (command === "createLink") {
      const url = prompt("Enter URL:")
      if (url) {
        (document as any).execCommand(command, false, url)
      }
    } else if (command === "insertImage") {
      const url = prompt("Enter image URL:")
      if (url) {
        (document as any).execCommand(command, false, url)
      }
    } else {
      (document as any).execCommand(command, false, value)
    }

    // Update content after command
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML)
    }
  }

  const handleTextSelection = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().length > 0) {
      setSelectedText(selection.toString())
      setShowCommentBox(true)
    } else {
      setShowCommentBox(false)
    }
  }

  const addComment = () => {
    if (newComment.trim() && selectedText) {
      const comment = {
        id: Date.now().toString(),
        user: "Current User", // TODO: Replace with actual user data
        text: newComment,
        position: window.getSelection()?.getRangeAt(0)?.startOffset || 0,
        timestamp: new Date().toLocaleTimeString(),
      }
      setComments([...comments, comment])
      setNewComment("")
      setShowCommentBox(false)
    }
  }

  const saveDocument = async () => {
    setSaving(true)
    try {
      await updateDocumentMutation({
        documentId: document.id as any,
        title,
        content,
      })
      setLastSaved(new Date().toLocaleString())
      setDocument({ ...document, title, updated_at: new Date().toISOString() })
    } catch (error) {
      console.error('Error saving document:', error)
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    if (editorRef.current && isEditing) {
      editorRef.current.addEventListener("mouseup", handleTextSelection)
      editorRef.current.addEventListener("keyup", handleTextSelection)

      return () => {
        if (editorRef.current) {
          editorRef.current.removeEventListener("mouseup", handleTextSelection)
          editorRef.current.removeEventListener("keyup", handleTextSelection)
        }
      }
    }
  }, [isEditing])

  return (
    <div className="h-full flex flex-col">
      <Card className="flex-1 flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Edit3 className="h-5 w-5 text-red-800" />
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="font-medium border-none p-0 h-auto focus:ring-0 text-lg"
                  placeholder="Document title"
                />
              </div>
              {lastSaved && (
                <Badge variant="secondary">
                  {saving ? "Saving..." : `Last saved: ${lastSaved}`}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              {/* Active Users */}
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-500" />
                <div className="flex -space-x-2">
                  {activeUsers.map((user) => (
                    <div
                      key={user.id}
                      className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium text-white"
                      style={{ backgroundColor: user.color }}
                      title={user.name}
                    >
                      {user.name.charAt(0)}
                    </div>
                  ))}
                </div>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <Button
                  variant={isEditing ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className={isEditing ? "bg-red-800 hover:bg-red-900" : ""}
                >
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={!isEditing ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setIsEditing(false)}
                  className={!isEditing ? "bg-red-800 hover:bg-red-900" : ""}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>

              <Button onClick={saveDocument} size="sm" disabled={saving}>
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Saving..." : "Save"}
              </Button>

              {onClose && (
                <Button variant="outline" size="sm" onClick={onClose}>
                  Close
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          {/* Toolbar */}
          {isEditing && (
            <div className="border-b p-4">
              <div className="flex items-center gap-2 flex-wrap">
                {formatButtons.map((button) => {
                  if (button.type === "separator") {
                    return <Separator key={button.id} orientation="vertical" className="h-6" />
                  }

                  const Icon = button.icon
                  return (
                    <Button
                      key={button.id}
                      variant="outline"
                      size="sm"
                      onClick={() => button.command && executeCommand(button.command, button.value)}
                      title={button.label}
                    >
                      {Icon && <Icon className="h-4 w-4" />}
                    </Button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Editor Area */}
          <div className="flex-1 flex">
            <div className="flex-1 p-6">
              <div
                ref={editorRef}
                contentEditable={isEditing}
                className={`min-h-full outline-none ${
                  isEditing
                    ? "prose prose-lg max-w-none focus:ring-2 focus:ring-red-800 focus:ring-opacity-20 rounded-lg p-4"
                    : "prose prose-lg max-w-none"
                }`}
                style={{
                  minHeight: "400px",
                  lineHeight: "1.6",
                  fontSize: "16px",
                }}
                dangerouslySetInnerHTML={{ __html: content }}
                onInput={(e) => setContent(e.currentTarget.innerHTML)}
                data-placeholder="Start typing your document..."
              />

              {/* Live cursors for collaborative editing */}
              {isEditing &&
                activeUsers.map((user) => (
                  <div
                    key={`editor-cursor-${user.id}`}
                    className="absolute pointer-events-none"
                    style={{
                      left: user.cursor, // Use actual cursor position
                      top: 0, // Use actual cursor position
                    }}
                  >
                    <div className="w-0.5 h-6 animate-pulse" style={{ backgroundColor: user.color }} />
                    <Badge className="absolute -top-6 left-0 text-xs" style={{ backgroundColor: user.color }}>
                      {user.name}
                    </Badge>
                  </div>
                ))}
            </div>

            {/* Comments Sidebar */}
            <div className="w-80 border-l bg-gray-50 p-4">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="h-4 w-4 text-red-800" />
                <span className="font-medium">Comments</span>
                <Badge variant="secondary">{comments.length}</Badge>
              </div>

              {/* Comment Input */}
              {showCommentBox && selectedText && (
                <Card className="mb-4 p-3">
                  <div className="text-sm text-gray-600 mb-2">Selected: "{selectedText.substring(0, 50)}..."</div>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full p-2 border rounded text-sm resize-none"
                    rows={3}
                  />
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" onClick={addComment}>
                      Comment
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setShowCommentBox(false)}>
                      Cancel
                    </Button>
                  </div>
                </Card>
              )}

              {/* Comments List */}
              <div className="space-y-3">
                {comments.map((comment) => (
                  <Card key={comment.id} className="p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-red-800 rounded-full flex items-center justify-center text-xs text-white">
                        {comment.user.charAt(0)}
                      </div>
                      <span className="font-medium text-sm">{comment.user}</span>
                      <span className="text-xs text-gray-500">{comment.timestamp}</span>
                    </div>
                    <p className="text-sm text-gray-700">{comment.text}</p>
                  </Card>
                ))}

                {comments.length === 0 && (
                  <div className="text-center text-gray-500 text-sm py-8">
                    No comments yet. Select text to add a comment.
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}