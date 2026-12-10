"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CheckCircle, AlertCircle, FileText, Brain, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DocumentGenerationStatusProps {
  status: {
    isGenerating: boolean
    jobId: string | null
    status: string
    progress: string
    error: string | null
  }
  onDismiss?: () => void
}

export default function DocumentGenerationStatus({ status, onDismiss }: DocumentGenerationStatusProps) {
  if (!status.isGenerating && status.status !== 'completed' && status.status !== 'failed') {
    return null
  }

  const getProgressValue = () => {
    switch (status.status) {
      case 'starting': return 15
      case 'processing': return 65
      case 'completed': return 100
      case 'failed': return 0
      default: return 0
    }
  }

  const getStatusIcon = () => {
    if (status.status === 'completed') return <CheckCircle className="h-5 w-5 text-green-600" />
    if (status.status === 'failed') return <AlertCircle className="h-5 w-5 text-red-600" />
    
    // Animated icons for different stages
    const progressMessages = [
      'Analyzing project requirements...',
      'Searching for relevant research papers...',
      'Processing academic sources...',
      'Generating comprehensive documents...',
      'Finalizing document structure...',
      'Almost done, adding finishing touches...'
    ]
    
    if (status.progress.includes('research')) {
      return <Search className="h-5 w-5 animate-pulse text-blue-600" />
    } else if (status.progress.includes('Generating') || status.progress.includes('Finalizing')) {
      return <FileText className="h-5 w-5 animate-pulse text-blue-600" />
    } else if (status.progress.includes('Analyzing')) {
      return <Brain className="h-5 w-5 animate-pulse text-blue-600" />
    }
    
    return <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
  }

  // Loading state
  if (status.isGenerating) {
    return (
      <Card className="mb-4 border-blue-200 bg-blue-50/50">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-4">
            {getStatusIcon()}
            <div className="flex-1 space-y-3">
              <div>
                <h4 className="font-semibold text-lg text-blue-900">
                  🤖 AI Document Generation in Progress
                </h4>
                <p className="text-sm text-blue-700 leading-relaxed">
                  {status.progress}
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-blue-600">
                  <span>Progress</span>
                  <span>{getProgressValue()}%</span>
                </div>
                <Progress 
                  value={getProgressValue()} 
                  className="w-full h-2"
                />
              </div>

              <div className="text-xs text-blue-600 space-y-1">
                <p>✨ This enhanced process includes:</p>
                <ul className="text-xs text-blue-600 ml-4 space-y-0.5">
                  <li>• Real-time web research and market analysis</li>
                  <li>• Academic paper analysis from multiple sources</li>
                  <li>• Current industry trends and insights integration</li>
                  <li>• Comprehensive document structuring with citations</li>
                  <li>• Quality assurance and professional formatting</li>
                </ul>
                {status.jobId && (
                  <p className="pt-2 font-mono text-blue-500">
                    Job ID: {status.jobId}
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Success state
  if (status.status === 'completed') {
    return (
      <Alert className="mb-4 border-green-200 bg-green-50">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          <strong>Success!</strong> {status.progress}
        </AlertDescription>
      </Alert>
    )
  }

  // Error state
  if (status.status === 'failed' && status.error) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex justify-between items-start">
          <div>
            <strong>Generation Failed:</strong> {status.error}
            <br />
            <span className="text-sm text-muted-foreground">
              Please try again or contact support if the issue persists.
            </span>
          </div>
          {onDismiss && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onDismiss}
              className="h-6 w-6 p-0 text-red-600 hover:text-red-800"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </AlertDescription>
      </Alert>
    )
  }

  return null
}
