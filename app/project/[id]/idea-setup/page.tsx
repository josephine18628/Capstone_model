"use client"

import { useState, useEffect, use, useRef } from "react"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Sparkles } from "lucide-react"
import { useQuery, useMutation, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

interface ProjectIdea {
  id?: string // Convex ID
  title: string
  category: "Entrepreneurship" | "Thesis" | "Applied"
  description: string
  validationScore: number
  complexity: "Beginner" | "Intermediate" | "Advanced"
  major?: string
}

export default function IdeaSetupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: slug } = use(params)
  const router = useRouter()
  const isMountedRef = useRef(true)
  const [projectId, setProjectId] = useState<Id<"projects"> | null>(null)
  const [step, setStep] = useState<'has-idea' | 'enter-idea' | 'generate-questions' | 'generating' | 'select-idea'>('has-idea')
  const [hasIdea, setHasIdea] = useState<boolean | null>(null)
  const [ideaText, setIdeaText] = useState("")
  const [category, setCategory] = useState<string>("")
  const [customInput, setCustomInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [generatedIdeas, setGeneratedIdeas] = useState<ProjectIdea[]>([])
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null)

  // Convex Data
  const convexUser = useQuery(api.users.viewer);
  const allProjects = useQuery(api.projects.getProjects);

  // Mutations/Actions
  const saveIdeaMutation = useMutation(api.ideas.saveIdea);
  const generateIdeasAction = useAction(api.ideas.generate);
  const updateProjectMutation = useMutation(api.projects.updateProject);

  useEffect(() => {
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Load project ID
  useEffect(() => {
    if (allProjects && isMountedRef.current) {
      // Find by slug
      let found = allProjects.find((p: any) => p.slug === slug);

      if (!found && allProjects.length > 0) {
        // Fallback to most recent (first one)
        found = allProjects[0];
        if (found.slug !== slug) {
          console.log(`Project found with different slug. Using project ID: ${found._id}`);
        }
      }

      if (found) {
        setProjectId(found._id);
      }
    }
  }, [allProjects, slug]);

  const handleHasIdea = (value: boolean) => {
    setHasIdea(value)
    // Small delay to ensure any open portals are closed
    setTimeout(() => {
      if (value) {
        setStep('enter-idea')
      } else {
        setStep('generate-questions')
      }
    }, 0)
  }

  const handleSubmitIdea = async () => {
    if (!ideaText.trim()) {
      setError("Please enter your idea")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      // Save Idea
      const ideaId = await saveIdeaMutation({
        title: ideaText.trim(),
        category: category || 'Applied',
        major: convexUser?.major || 'General',
        complexity: 'Intermediate',
        description: ideaText.trim(),
        validationScore: 90,
        tavily: {
          isUserSubmitted: true,
          capstoneType: category || 'Applied',
          submissionDate: new Date().toISOString()
        }
      });

      // Update Project
      if (!projectId) throw new Error("No project found to link idea to.");

      await updateProjectMutation({
        projectId: projectId,
        ideaId: ideaId,
        idea_setup_completed: true
      });

      if (isMountedRef.current) {
        router.push(`/ideas`)
      }
    } catch (err: any) {
      if (isMountedRef.current) {
        setError(err.message || 'Failed to save idea')
        setIsLoading(false)
      }
    }
  }

  const handleGenerateIdeas = async () => {
    if (!category) {
      setError("Please select a category")
      return
    }

    setIsLoading(true)
    setError("")
    setStep('generating')

    try {
      const field = (customInput.trim() || convexUser?.major || '').trim()
      if (!field) throw new Error('Please describe your field of interest in the box.')
      const data = await generateIdeasAction({
        field,
        major: convexUser?.major || undefined,
        category,
        customInput: customInput.trim() || undefined,
        // userId implicit
      });

      if (!data.ideas || data.ideas.length === 0) {
        throw new Error('No ideas were generated. Please try again.')
      }

      if (isMountedRef.current) {
        // Map to ProjectIdea (add types matches)
        const ideas = (data.ideas as any[]).map((i: any) => ({
          ...i,
          validationScore: i.validationScore || 0,
          complexity: i.complexity || 'Intermediate'
        }));
        setGeneratedIdeas(ideas)
        setStep('select-idea')
      }
    } catch (err: any) {
      console.error('Error generating ideas:', err)
      if (isMountedRef.current) {
        setError(err.message || 'Failed to generate ideas. Please try again.')
        setStep('generate-questions')
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false)
      }
    }
  }

  const handleSelectIdea = async (idea: ProjectIdea) => {
    setIsLoading(true)
    setError("")

    try {
      // Save first to get ID
      const ideaId = await saveIdeaMutation({
        title: idea.title,
        category: idea.category,
        description: idea.description,
        complexity: idea.complexity,
        validationScore: idea.validationScore,
        major: idea.major || convexUser?.major || undefined,
      });

      if (!projectId) throw new Error("No project found");

      await updateProjectMutation({
        projectId: projectId,
        ideaId: ideaId,
        idea_setup_completed: true
      });

      // Redirect to ideas page to show the saved idea
      if (isMountedRef.current) {
        router.push(`/ideas`)
      }
    } catch (err: any) {
      if (isMountedRef.current) {
        setError(err.message || 'Failed to select idea')
        setIsLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-100 via-purple-100 to-green-100 flex items-center justify-center p-4">
      {/* Main Card */}
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Left Section - Text and Input */}
          <div className="flex-1 p-12 flex flex-col justify-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {step === 'has-idea' && "Do you already have an idea?"}
              {step === 'enter-idea' && "Tell us about your idea"}
              {step === 'generate-questions' && "Let's find you an idea"}
              {step === 'generating' && "Generating ideas..."}
              {step === 'select-idea' && "Choose an idea"}
            </h1>
            <p className="text-lg text-gray-700 mb-2">
              {step === 'has-idea' && (
                <>
                  Do you already have an idea for your <strong>capstone project</strong>?
                </>
              )}
              {step === 'enter-idea' && (
                <>
                  Share your project idea with us. We'll help you refine it and get started.
                </>
              )}
              {step === 'generate-questions' && (
                <>
                  Answer a few questions and we'll generate personalized ideas for your capstone project.
                </>
              )}
              {step === 'generating' && (
                <>
                  We're analyzing your preferences and generating unique ideas for you...
                </>
              )}
              {step === 'select-idea' && (
                <>
                  Here are some ideas tailored for you. Select one that interests you.
                </>
              )}
            </p>
            {step === 'has-idea' && (
              <p className="text-gray-600 mb-8 leading-relaxed">
                If you already have a project idea in mind, we can help you get started right away. If not, we'll ask you a few questions to generate some ideas that match your interests and major.
              </p>
            )}

            <div className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">
                  {error}
                </div>
              )}

              {step === 'has-idea' && (
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <button
                      onClick={() => handleHasIdea(true)}
                      className="flex-1 py-4 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-colors text-lg"
                    >
                      Yes, I have an idea
                    </button>
                    <button
                      onClick={() => handleHasIdea(false)}
                      className="flex-1 py-4 rounded-lg border-2 border-gray-300 hover:border-gray-400 bg-white text-gray-700 font-semibold transition-colors text-lg"
                    >
                      No, help me find one
                    </button>
                  </div>
                </div>
              )}

              {step === 'enter-idea' && (
                <div className="space-y-4" key="enter-idea">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Project Category
                    </label>
                    <Select value={category} onValueChange={setCategory} key="enter-category-select">
                      <SelectTrigger className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-white text-black focus:outline-none focus:border-blue-500 transition-colors">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-2 border-gray-200">
                        <SelectItem value="Applied">Applied</SelectItem>
                        <SelectItem value="Thesis">Thesis</SelectItem>
                        <SelectItem value="Entrepreneurship">Entrepreneurship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Describe your idea
                    </label>
                    <Textarea
                      value={ideaText}
                      onChange={(e) => setIdeaText(e.target.value)}
                      placeholder="Enter your capstone project idea here..."
                      rows={6}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setCategory("")
                        setTimeout(() => setStep('has-idea'), 0)
                      }}
                      className="px-4 py-2 rounded-lg border-2 border-gray-300 hover:border-gray-400 bg-white text-gray-700 font-semibold transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmitIdea}
                      disabled={isLoading || !ideaText.trim() || !category}
                      className="flex-1 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                          Saving...
                        </>
                      ) : (
                        "Continue"
                      )}
                    </button>
                  </div>
                </div>
              )}

              {step === 'generate-questions' && (
                <div className="space-y-4" key="generate-questions">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Project Category
                    </label>
                    <Select value={category} onValueChange={setCategory} key="generate-category-select">
                      <SelectTrigger className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-white text-black focus:outline-none focus:border-blue-500 transition-colors">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-2 border-gray-200">
                        <SelectItem value="Applied">Applied</SelectItem>
                        <SelectItem value="Thesis">Thesis</SelectItem>
                        <SelectItem value="Entrepreneurship">Entrepreneurship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Additional Requirements (Optional)
                    </label>
                    <Textarea
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Any specific requirements, interests, or constraints for your project..."
                      rows={4}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setCategory("")
                        setTimeout(() => setStep('has-idea'), 0)
                      }}
                      className="px-4 py-2 rounded-lg border-2 border-gray-300 hover:border-gray-400 bg-white text-gray-700 font-semibold transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleGenerateIdeas}
                      disabled={isLoading || !category}
                      className="flex-1 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4 inline" />
                          Generate Ideas
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {step === 'generating' && (
                <div className="text-center py-12">
                  <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-500" />
                  <p className="text-gray-600 text-lg">Generating personalized ideas for you...</p>
                </div>
              )}

              {step === 'select-idea' && (
                <div className="space-y-4">
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {generatedIdeas.map((idea, index) => (
                      <div
                        key={idea.id || index}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${selectedIdeaId === idea.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        onClick={() => setSelectedIdeaId(idea.id || null)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-2 text-gray-900">{idea.title}</h3>
                            <p className="text-sm text-gray-600 mb-3">{idea.description}</p>
                            <div className="flex gap-2 flex-wrap">
                              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                {idea.category}
                              </span>
                              <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">
                                {idea.complexity}
                              </span>
                              {idea.validationScore && (
                                <span className="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded">
                                  Score: {idea.validationScore}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedIdeaId(null)
                        setTimeout(() => setStep('generate-questions'), 0)
                      }}
                      className="px-4 py-2 rounded-lg border-2 border-gray-300 hover:border-gray-400 bg-white text-gray-700 font-semibold transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => {
                        const selected = generatedIdeas.find(i => i.id === selectedIdeaId)
                        if (selected) handleSelectIdea(selected)
                      }}
                      disabled={isLoading || !selectedIdeaId}
                      className="flex-1 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                          Setting up...
                        </>
                      ) : (
                        "Continue with Selected Idea"
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Section - Illustration (only show on has-idea step) */}
          {step === 'has-idea' && (
            <div className="flex-1 bg-teal-500 flex items-center justify-center p-12 relative overflow-hidden">
              {/* Diving Illustration */}
              <div className="relative w-full h-full max-w-md">
                {/* Water/Ocean */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-blue-800 rounded-t-full"></div>

                {/* Diving Board */}
                <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2">
                  <div className="relative">
                    {/* Ladder */}
                    <div className="absolute -left-8 bottom-0 w-2 h-16 bg-amber-800 rounded"></div>
                    <div className="absolute -left-6 bottom-0 w-1 h-16 bg-amber-700"></div>

                    {/* Board */}
                    <div className="w-24 h-4 bg-amber-800 rounded-t-lg shadow-lg"></div>

                    {/* Person - Diving Pose */}
                    <div className="absolute -top-16 left-1/2 transform -translate-x-1/2">
                      {/* Head */}
                      <div className="w-8 h-8 bg-gray-300 rounded-full mx-auto mb-1"></div>
                      {/* Body - Bent forward */}
                      <div className="relative">
                        {/* Torso */}
                        <div className="w-6 h-10 bg-purple-600 mx-auto rounded-t-lg"></div>
                        {/* Arms - Clasped together */}
                        <div className="absolute top-2 left-1/2 transform -translate-x-1/2">
                          <div className="w-8 h-2 bg-gray-800 rounded-full"></div>
                        </div>
                        {/* Legs - Bent */}
                        <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
                          <div className="w-3 h-6 bg-gray-800 rounded-b-lg transform rotate-12"></div>
                          <div className="w-3 h-6 bg-gray-800 rounded-b-lg transform -rotate-12 ml-3"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
