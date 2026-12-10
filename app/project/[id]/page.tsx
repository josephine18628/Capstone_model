"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { Brain, ArrowLeft, Settings } from "lucide-react"
import Whiteboard from "@/components/whiteboard"
import CollaborativeEditor from "@/components/collaborative-editor"
import DocumentManager from "@/components/document-manager"
import TasksManager from "@/components/tasks-manager"
import ResearchManager from "@/components/research-manager"
import TeamManager from "@/components/team-manager"
import DocumentGenerationStatus from "@/components/document-generation-status"

import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: slug } = use(params)
  const router = useRouter()

  const projectData = useQuery(api.projects.getProject, { slug });
  const project = projectData?.project || null;
  const projectId = project?.id ? project.id : null;
  const projectDocuments = useQuery(
    api.documents.getProjectDocuments,
    projectId ? { projectId: projectId as any } : "skip"
  );

  const createJob = useMutation(api.documents.createJob);
  const inviteMemberMutation = useMutation(api.projects.inviteMember);

  const [activeTab, setActiveTab] = useState("overview")
  const [newNote, setNewNote] = useState("")
  const [selectedDocument, setSelectedDocument] = useState<any>(null)
  const [showEditor, setShowEditor] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)

  const [documentGenerationStatus, setDocumentGenerationStatus] = useState<{
    isGenerating: boolean
    jobId: Id<"generation_jobs"> | null
    status: string
    progress: string
    error: string | null
  }>({
    isGenerating: false,
    jobId: null,
    status: '',
    progress: '',
    error: null
  })

  // Reactive job status
  const jobStatus = useQuery(api.documents.getJob,
    documentGenerationStatus.jobId ? { jobId: documentGenerationStatus.jobId } : "skip"
  );

  useEffect(() => {
    if (projectData && projectData.idea_setup_completed === false) {
      router.push(`/project/${slug}/idea-setup`)
    }
  }, [projectData, slug, router]);

  // Effect to update status based on job query
  useEffect(() => {
    if (jobStatus) {
      if (jobStatus.status === 'completed') {
        setDocumentGenerationStatus(prev => ({
          ...prev,
          status: 'completed',
          progress: 'Documents generated successfully! Refreshing page...',
          isGenerating: false
        }));
        setTimeout(() => {
          window.location.reload(); // Refresh to see new docs
        }, 2000);
      } else if (jobStatus.status === 'failed') {
        setDocumentGenerationStatus(prev => ({
          ...prev,
          status: 'failed',
          progress: '',
          error: jobStatus.error || 'Document generation failed',
          isGenerating: false
        }));
      } else if (jobStatus.status === 'processing' || jobStatus.status === 'pending') {
        // Simulate progress messages or leave generic
        setDocumentGenerationStatus(prev => ({
          ...prev,
          status: jobStatus.status,
          progress: prev.progress || 'Processing...'
        }));
      }
    }
  }, [jobStatus]);


  const handleGenerateDocuments = async () => {
    if (!projectId || !project) return;

    setDocumentGenerationStatus({
      isGenerating: true,
      jobId: null,
      status: 'starting',
      progress: 'Initializing document generation...',
      error: null
    })

    try {
      const jobId = await createJob({
        projectId: projectId,
        capstoneType: project.capstone_type,
        ideaTitle: project.name || "Untitled"
      });

      setDocumentGenerationStatus(prev => ({
        ...prev,
        jobId: jobId,
        status: 'pending',
        progress: 'Job created, waiting for processor...'
      }));

    } catch (error: any) {
      setDocumentGenerationStatus(prev => ({
        ...prev,
        status: 'failed',
        progress: '',
        error: error.message || 'Failed to start document generation',
        isGenerating: false
      }))
    }
  }

  const handleOpenDocument = (document: any) => {
    setSelectedDocument(document)
    setShowEditor(true)
  }

  const handleCloseEditor = () => {
    setShowEditor(false)
    setSelectedDocument(null)
  }

  const clearGenerationStatus = () => {
    setDocumentGenerationStatus({
      isGenerating: false,
      jobId: null,
      status: '',
      progress: '',
      error: null
    })
  }

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !projectId) return

    setInviting(true)
    try {
      await inviteMemberMutation({
        projectId: projectId,
        email: inviteEmail
      });

      alert('Invitation sent!')
      setInviteEmail('')
    } catch (error: any) {
      alert(error.message || 'Failed to send invitation')
    } finally {
      setInviting(false)
    }
  }

  const completedTasks = project?.tasks?.filter((task) => task.status === 'done').length || 0
  const totalTasks = project?.tasks?.length || 0

  if (!project) return <div className="p-6">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <Brain className="h-6 w-6 text-red-800" />
              <span className="text-xl font-bold text-gray-900">{project.name}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className="bg-red-100 text-red-800">{project.capstone_type}</Badge>
            <Badge className="bg-red-50 text-red-700">{project.status}</Badge>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Project Overview */}
        <div className="mb-8">
          <div className="grid md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-red-800">{project.progress || 0}%</div>
                <div className="text-sm text-gray-600">Progress</div>
                <Progress value={project.progress || 0} className="mt-2" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-red-700">
                  {completedTasks}/{totalTasks}
                </div>
                <div className="text-sm text-gray-600">Tasks Completed</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-red-600">{project.members?.length || 0}</div>
                <div className="text-sm text-gray-600">Team Members</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-red-500">{project.documents?.length || 0}</div>
                <div className="text-sm text-gray-600">Documents</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="editor">Editor</TabsTrigger>
            <TabsTrigger value="whiteboard">Whiteboard</TabsTrigger>
            <TabsTrigger value="research">Research</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Project Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">{project.description}</p>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-red-600 rounded-full" />
                      <span className="text-sm">Project created</span>
                      <span className="text-xs text-gray-500">Recently</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Add a quick note or reminder..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={4}
                  />
                  <Button className="mt-3" size="sm">
                    Save Note
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-4">
            {projectId && <TasksManager projectId={projectId} />}
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            {/* Document Generation Status */}
            <DocumentGenerationStatus
              status={documentGenerationStatus}
              onDismiss={clearGenerationStatus}
            />

            {!showEditor ? (
              projectId && (
                <DocumentManager
                  projectId={projectId}
                  documents={(projectDocuments ?? []) as any}
                  onOpenDocument={handleOpenDocument}
                  onGenerateDocuments={handleGenerateDocuments}
                  isGenerating={documentGenerationStatus.isGenerating}
                />
              )
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Button variant="outline" onClick={handleCloseEditor}>
                    ← Back to Documents
                  </Button>
                  <h3 className="text-lg font-semibold">{selectedDocument?.title}</h3>
                </div>
                <CollaborativeEditor
                  document={selectedDocument}
                  onClose={handleCloseEditor}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="editor" className="space-y-4">
            {projectId && (
              <CollaborativeEditor
                document={{
                  id: 0,
                  title: "New Document",
                  doc_type: "document",
                  content: "<h1>Project Documentation</h1><p>Start writing your project documentation here...</p>",
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                  project_id: projectId as any
                }}
              />
            )}
          </TabsContent>


          <TabsContent value="whiteboard" className="space-y-4">
            {projectId && (
              <Whiteboard
                projectId={projectId}
                isCollaborative={true}
                documentId={project.documents?.find(d => d.doc_type === 'whiteboard')?.id}
              />
            )}
          </TabsContent>

          <TabsContent value="research" className="space-y-4">
            {projectId && <ResearchManager projectId={projectId} />}
          </TabsContent>

          <TabsContent value="team" className="space-y-4">
            {projectId && <TeamManager projectId={projectId} members={project.members} />}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
