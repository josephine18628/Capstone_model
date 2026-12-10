"use client"

import { useState } from "react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Brain, Lightbulb, CheckCircle } from "lucide-react"

interface CustomIdeaFormProps {
  onIdeaSubmitted: (idea: any) => void
  userMajor?: string
}

interface CustomIdea {
  title: string
  description: string
  complexity: 'Low' | 'Medium' | 'High'
  timeline: string
  expectedOutcome: string
  technologies: string
  challenges: string
}

const CAPSTONE_TYPES = [
  { value: "Applied", label: "Applied Project", description: "Build a working solution/application" },
  { value: "Thesis", label: "Research Thesis", description: "Conduct academic research and analysis" },
  { value: "Entrepreneurship", label: "Entrepreneurship", description: "Create a business/startup venture" }
]

export default function CustomIdeaForm({ onIdeaSubmitted, userMajor }: CustomIdeaFormProps) {
  const [idea, setIdea] = useState<CustomIdea>({
    title: '',
    description: '',
    complexity: 'Medium',
    timeline: '3-4 months',
    expectedOutcome: '',
    technologies: '',
    challenges: ''
  })
  const [capstoneType, setCapstoneType] = useState<'Applied' | 'Thesis' | 'Entrepreneurship'>('Applied')
  const saveIdeaMutation = useMutation(api.ideas.saveIdea)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    if (!idea.title.trim() || !idea.description.trim()) {
      alert('Please fill in at least the title and description')
      return
    }

    setSubmitting(true)
    try {
      // Create the idea object in the format expected by the system
      const projectIdea = {
        title: idea.title,
        description: idea.description,
        category: capstoneType, // Use capstone type as main category
        major: userMajor || 'Computer Science',
        complexity: idea.complexity,
        timeline: idea.timeline,
        validationScore: 90, // High score for user-submitted ideas
        feasibilityScore: 0, // Will be analyzed later if requested
        isUserSubmitted: true,
        sources: {
          web: [],
          capstones: []
        },
        buildsOn: [],
        metadata: {
          expectedOutcome: idea.expectedOutcome,
          technologies: idea.technologies,
          challenges: idea.challenges,
          submissionDate: new Date().toISOString(),
          isUserSubmitted: true
        }
      }

      // Save to database using existing save route
      const ideaId = await saveIdeaMutation({
        title: projectIdea.title,
        category: projectIdea.category,
        description: projectIdea.description,
        complexity: projectIdea.complexity,
        validationScore: projectIdea.validationScore,
        tavily: { isUserSubmitted: true, metadata: projectIdea.metadata },
        major: projectIdea.major,
      })
      const saved = { ...projectIdea, id: ideaId } as any
      setSubmitted(true)
      onIdeaSubmitted(saved)
    } catch (error) {
      console.error('Error submitting idea:', error)
      alert('Failed to submit your idea. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setIdea({
      title: '',
      description: '',
      complexity: 'Medium',
      timeline: '3-4 months',
      expectedOutcome: '',
      technologies: '',
      challenges: ''
    })
    setCapstoneType('Applied')
    setSubmitted(false)
  }

  if (submitted) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-6 text-center">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-green-800 mb-2">Idea Submitted Successfully!</h3>
          <p className="text-green-700 mb-4">
            Your project idea has been saved and is ready for project creation.
          </p>
          <div className="flex gap-2 justify-center">
            <Button onClick={resetForm} variant="outline">
              Submit Another Idea
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-6 w-6 text-red-800" />
          Submit Your Own Project Idea
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Capstone Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Capstone Type *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {CAPSTONE_TYPES.map((type) => (
              <label key={type.value} className="cursor-pointer">
                <div className={`p-3 border rounded-lg ${
                  capstoneType === type.value 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-200 hover:border-red-300'
                }`}>
                  <input
                    type="radio"
                    name="capstoneType"
                    value={type.value}
                    checked={capstoneType === type.value}
                    onChange={(e) => setCapstoneType(e.target.value as any)}
                    className="sr-only"
                  />
                  <div className="font-medium text-sm">{type.label}</div>
                  <div className="text-xs text-gray-600 mt-1">{type.description}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Basic Information */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Project Title *
          </label>
          <Input
            value={idea.title}
            onChange={(e) => setIdea({ ...idea, title: e.target.value })}
            placeholder="Enter your project title..."
            className="w-full"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Project Description *
          </label>
          <Textarea
            value={idea.description}
            onChange={(e) => setIdea({ ...idea, description: e.target.value })}
            placeholder="Describe your project idea in detail. What problem does it solve? What are the main features?"
            className="min-h-[120px]"
          />
        </div>

        {/* Project Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estimated Complexity
            </label>
            <Select value={idea.complexity} onValueChange={(value: any) => setIdea({ ...idea, complexity: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low - Basic functionality</SelectItem>
                <SelectItem value="Medium">Medium - Moderate complexity</SelectItem>
                <SelectItem value="High">High - Advanced features</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expected Timeline
            </label>
            <Select value={idea.timeline} onValueChange={(value) => setIdea({ ...idea, timeline: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2-3 months">2-3 months</SelectItem>
                <SelectItem value="3-4 months">3-4 months</SelectItem>
                <SelectItem value="4-5 months">4-5 months</SelectItem>
                <SelectItem value="5-6 months">5-6 months</SelectItem>
                <SelectItem value="6+ months">6+ months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Additional Details */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expected Outcome
          </label>
          <Textarea
            value={idea.expectedOutcome}
            onChange={(e) => setIdea({ ...idea, expectedOutcome: e.target.value })}
            placeholder="What do you expect to achieve with this project? What will be the final deliverable?"
            className="min-h-[80px]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Technologies/Tools
          </label>
          <Input
            value={idea.technologies}
            onChange={(e) => setIdea({ ...idea, technologies: e.target.value })}
            placeholder="List the main technologies, frameworks, or tools you plan to use (e.g., React, Python, TensorFlow)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Anticipated Challenges
          </label>
          <Textarea
            value={idea.challenges}
            onChange={(e) => setIdea({ ...idea, challenges: e.target.value })}
            placeholder="What challenges do you anticipate? What areas might you need help with?"
            className="min-h-[80px]"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <Button 
            onClick={handleSubmit}
            disabled={!idea.title.trim() || !idea.description.trim() || submitting}
            className="w-full bg-red-800 hover:bg-red-900"
          >
            {submitting ? 'Submitting Your Idea...' : 'Submit My Project Idea'}
          </Button>
        </div>

        {/* Help Text */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">💡 Tips for a Great Project Idea:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Be specific about the problem you're solving</li>
            <li>• Consider the scope - make sure it's achievable in your timeline</li>
            <li>• Think about what makes your idea unique or valuable</li>
            <li>• Consider your technical skills and learning goals</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
