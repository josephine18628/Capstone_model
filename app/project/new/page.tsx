"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Brain, ArrowLeft, Users, User } from "lucide-react"

import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

interface ProjectIdea {
  _id: Id<"ideas">
  title: string
  category: string
  description?: string
  validationscore?: number
}

export default function NewProjectPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const ideaIdParam = searchParams.get('ideaId')

  const idea = useQuery(api.ideas.getIdea, ideaIdParam ? { ideaId: ideaIdParam } : "skip");
  const createProject = useMutation(api.projects.create);

  const [projectTitle, setProjectTitle] = useState("")
  const [projectDescription, setProjectDescription] = useState("")
  const [projectMode, setProjectMode] = useState<"solo" | "team">("solo")
  const [teamEmails, setTeamEmails] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  // Pre-fill form when idea is loaded
  useEffect(() => {
    if (idea) {
      setProjectTitle(idea.title);
      setProjectDescription(idea.description || "");
    }
  }, [idea]);

  const handleCreateProject = async () => {
    setIsCreating(true)
    try {
      const emails = projectMode === 'team' ? teamEmails.split(',').map((e) => e.trim()).filter(Boolean) : []

      const { projectId, projectSlug } = await createProject({
        title: projectTitle,
        description: projectDescription,
        category: idea?.category || 'Applied',
        mode: projectMode,
        teamEmails: emails,
        ideaId: idea?._id, // convex ID
        ideaTitle: idea?.title,
      });

      router.push(`/project/${projectSlug || projectId}`)
    } catch (err: any) {
      alert(err.message || 'Failed to create project')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center space-x-4">
          <Link href="/generate">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Ideas
            </Button>
          </Link>
          <div className="flex items-center space-x-2">
            <Brain className="h-6 w-6 text-red-800" />
            <span className="text-xl font-bold text-gray-900">Create New Project</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {idea && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Selected Idea</CardTitle>
                <Badge className="bg-red-100 text-red-800">{idea.validationscore}% Validated</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="font-semibold text-lg mb-2">{idea.title}</h3>
              <p className="text-gray-600 text-sm">{idea.description}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Project Setup</CardTitle>
            <CardDescription>Configure your project details and collaboration settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="projectTitle">Project Title</Label>
              <Input
                id="projectTitle"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="Enter your project title"
              />
            </div>

            <div>
              <Label htmlFor="projectDescription">Project Description</Label>
              <Textarea
                id="projectDescription"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Describe your project goals and approach"
                rows={4}
              />
            </div>

            <div>
              <Label>Project Mode</Label>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <Card
                  className={`cursor-pointer transition-all ${projectMode === "solo" ? "ring-2 ring-red-800 bg-red-50" : "hover:bg-gray-50"}`}
                  onClick={() => setProjectMode("solo")}
                >
                  <CardContent className="p-4 text-center">
                    <User className="h-8 w-8 mx-auto mb-2 text-red-800" />
                    <h3 className="font-medium">Solo Project</h3>
                    <p className="text-sm text-gray-600">Work independently</p>
                  </CardContent>
                </Card>

                <Card
                  className={`cursor-pointer transition-all ${projectMode === "team" ? "ring-2 ring-red-800 bg-red-50" : "hover:bg-gray-50"}`}
                  onClick={() => setProjectMode("team")}
                >
                  <CardContent className="p-4 text-center">
                    <Users className="h-8 w-8 mx-auto mb-2 text-red-700" />
                    <h3 className="font-medium">Team Project</h3>
                    <p className="text-sm text-gray-600">Collaborate with others</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {projectMode === "team" && (
              <div>
                <Label htmlFor="teamEmails">Team Member Emails</Label>
                <Textarea
                  id="teamEmails"
                  value={teamEmails}
                  onChange={(e) => setTeamEmails(e.target.value)}
                  placeholder="Enter email addresses separated by commas&#10;example@university.edu, teammate@university.edu"
                  rows={3}
                />
                <p className="text-sm text-gray-500 mt-1">
                  Team members will receive invitation emails to join your project
                </p>
              </div>
            )}

            <Button
              onClick={handleCreateProject}
              className="w-full bg-red-800 hover:bg-red-700 text-white"
              size="lg"
              disabled={isCreating || !projectTitle.trim()}
            >
              {isCreating ? "Creating Project..." : "Create Project"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
