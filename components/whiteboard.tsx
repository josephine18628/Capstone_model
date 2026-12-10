"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Pen, Eraser, Square, Circle, Type, Undo, Redo, Download, Trash2, Palette, Users, Save } from "lucide-react"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

interface DrawingPoint {
  x: number
  y: number
  tool: string
  color: string
  size: number
  timestamp: number
  userId: string
}

interface WhiteboardProps {
  projectId: Id<"projects">
  isCollaborative?: boolean
  documentId?: Id<"documents">
}

export default function Whiteboard({ projectId, isCollaborative = true, documentId }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentTool, setCurrentTool] = useState("pen")
  const [currentColor, setCurrentColor] = useState("#991b1b")
  const [currentSize, setCurrentSize] = useState(3)
  const [drawingHistory, setDrawingHistory] = useState<DrawingPoint[][]>([])
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<string | null>(null)

  // Create or Update mutation
  const createDocumentMutation = useMutation(api.documents.createDocument)
  const updateDocumentMutation = useMutation(api.documents.updateDocument)

  // Fetch document if we have an ID
  const documentData = useQuery(api.documents.getDocument, documentId ? { id: documentId } : "skip")

  // Local state for active whiteboard ID (if we create one)
  const [activeWhiteboardId, setActiveWhiteboardId] = useState<Id<"documents"> | undefined>(documentId)

  // Load initial data from query
  useEffect(() => {
    if (documentData) {
      if (documentData.content && typeof documentData.content === 'object') {
        const content = documentData.content;
        if (content.imageData) {
          const canvas = canvasRef.current
          const ctx = canvas?.getContext('2d')
          if (canvas && ctx) {
            const img = new Image()
            img.onload = () => {
              ctx.clearRect(0, 0, canvas.width, canvas.height)
              ctx.drawImage(img, 0, 0)
            }
            img.src = content.imageData
          }
        }
        if (content.drawingHistory) {
          setDrawingHistory(content.drawingHistory)
        }
      }
      setLastSaved(new Date(documentData.updated_at ? documentData.updated_at : Date.now()).toLocaleString())
    }
  }, [documentData])

  useEffect(() => {
    if (documentId) {
      setActiveWhiteboardId(documentId)
    }
  }, [documentId])


  const colors = [
    "#991b1b", // Maroon
    "#000000", // Black
    "#059669", // Green
    "#2563eb", // Blue
    "#dc2626", // Red
    "#7c3aed", // Purple
    "#ea580c", // Orange
    "#0891b2", // Cyan
  ]

  const tools = [
    { id: "pen", icon: Pen, label: "Pen" },
    { id: "eraser", icon: Eraser, label: "Eraser" },
    { id: "rectangle", icon: Square, label: "Rectangle" },
    { id: "circle", icon: Circle, label: "Circle" },
    { id: "text", icon: Type, label: "Text" },
  ]

  // Auto-save functionality
  useEffect(() => {
    const autoSave = () => {
      if (canvasRef.current && (activeWhiteboardId || drawingHistory.length > 0)) {
        saveWhiteboard()
      }
    }

    const interval = setInterval(autoSave, 30000) // Auto-save every 30 seconds
    return () => clearInterval(interval)
  }, [activeWhiteboardId, drawingHistory])

  const saveWhiteboard = async () => {
    if (!canvasRef.current) return

    setSaving(true)
    try {
      const canvas = canvasRef.current
      const imageData = canvas.toDataURL()
      const content = {
        imageData,
        drawingHistory,
        dimensions: { width: canvas.width, height: canvas.height }
      }

      if (activeWhiteboardId) {
        await updateDocumentMutation({
          documentId: activeWhiteboardId,
          title: "Collaborative Whiteboard", // Optional update
          content: content
        })
      } else {
        // Create new
        const result = await createDocumentMutation({
          projectId,
          title: "Collaborative Whiteboard",
          docType: "whiteboard",
          content
        })
        if (result.document) {
          setActiveWhiteboardId(result.document._id)
        }
      }

      setLastSaved(new Date().toLocaleString())
    } catch (error) {
      console.error('Error saving whiteboard:', error)
    } finally {
      setSaving(false)
    }
  }

  const startDrawing = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      setIsDrawing(true)

      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.strokeStyle = currentTool === "eraser" ? "#ffffff" : currentColor
        ctx.lineWidth = currentTool === "eraser" ? currentSize * 2 : currentSize
        ctx.lineCap = "round"
      }
    },
    [currentTool, currentColor, currentSize],
  )

  const draw = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawing) return

      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.lineTo(x, y)
        ctx.stroke()
      }

      // Record drawing point for history
      const point: DrawingPoint = {
        x,
        y,
        tool: currentTool,
        color: currentColor,
        size: currentSize,
        timestamp: Date.now(),
        userId: "current-user"
      }

      // Add to current stroke
      setDrawingHistory(prev => {
        const newHistory = [...prev]
        if (newHistory[newHistory.length - 1]) {
          newHistory[newHistory.length - 1].push(point)
        } else {
          newHistory.push([point])
        }
        return newHistory
      })
    },
    [isDrawing, currentTool, currentColor, currentSize],
  )

  const stopDrawing = useCallback(() => {
    if (isDrawing) {
      setIsDrawing(false)
      // Start a new stroke
      setDrawingHistory(prev => [...prev, []])
    }
  }, [isDrawing])

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      setDrawingHistory([])
    }
  }

  const downloadCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement("a")
    link.download = `whiteboard-${projectId}-${Date.now()}.png`
    link.href = canvas.toDataURL()
    link.click()
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
  }, [])

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-red-800" />
            Collaborative Whiteboard
          </CardTitle>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={saveWhiteboard}
              disabled={saving}
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save"}
            </Button>
            {lastSaved && (
              <span className="text-sm text-gray-500">
                Last saved: {lastSaved}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Toolbar */}
        <div className="border-b p-4 space-y-4">
          {/* Tools */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Tools:</span>
            {tools.map((tool) => (
              <Button
                key={tool.id}
                variant={currentTool === tool.id ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentTool(tool.id)}
                className={currentTool === tool.id ? "bg-red-800 hover:bg-red-900" : ""}
              >
                <tool.icon className="h-4 w-4" />
              </Button>
            ))}
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="sm">
              <Undo className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Redo className="h-4 w-4" />
            </Button>
          </div>

          {/* Colors and Size */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Color:</span>
              <div className="flex gap-1">
                {colors.map((color) => (
                  <button
                    key={color}
                    className={`w-6 h-6 rounded border-2 ${currentColor === color ? "border-gray-400" : "border-gray-200"
                      }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setCurrentColor(color)}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Size:</span>
              <input
                type="range"
                min="1"
                max="20"
                value={currentSize}
                onChange={(e) => setCurrentSize(Number(e.target.value))}
                className="w-20"
              />
              <span className="text-sm text-gray-500 w-6">{currentSize}</span>
            </div>

            <Separator orientation="vertical" className="h-6" />

            <Button variant="outline" size="sm" onClick={clearCanvas}>
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={downloadCanvas}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full h-96 border-b cursor-crosshair"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
          />
        </div>
      </CardContent>
    </Card>
  )
}