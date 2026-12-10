"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"

export default function CreateProjectPage() {
  const router = useRouter()
  const user = useQuery(api.users.viewer);
  const isAuthLoading = user === undefined;
  const isAuthenticated = user !== null;
  const createProject = useMutation(api.projects.create)

  const [projectName, setProjectName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isAuthLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!projectName.trim()) {
      setError("Please enter a project name")
      return
    }

    if (!isAuthenticated) {
      setError("You must be logged in to create a project");
      return;
    }

    setIsLoading(true)
    try {
      const { projectId, projectSlug } = await createProject({
        title: projectName.trim(),
        description: `Project: ${projectName.trim()}`,
        category: 'Applied', // Default
        mode: 'solo', // Default
        teamEmails: [], // Default
      })

      // Redirect to idea setup page after successful creation
      // Note: Logic in original was based on response containing projectSlug
      if (projectSlug) {
        router.push(`/project/${projectSlug}/idea-setup`)
      } else {
        router.push(`/project/${projectId}/idea-setup`)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create project')
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    // Convex signOut handled by useAuthActions or custom logout route?
    // We recently implemented logout route /auth/logout
    // Or we can use useAuthActions from @convex-dev/auth/react
    router.push('/auth/logout');
  }

  if (!isAuthenticated && isAuthLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-r from-blue-100 via-purple-100 to-green-100 flex items-center justify-center">
        <div className="text-center text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-100 via-purple-100 to-green-100 flex items-center justify-center p-4">
      {/* Sign Out Link */}
      <div className="absolute top-6 right-6">
        <button
          onClick={handleSignOut}
          className="text-gray-700 hover:text-gray-900 transition-colors text-sm"
        >
          Sign Out
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Left Section - Text and Input */}
          <div className="flex-1 p-12 flex flex-col justify-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Ready to dive into your research?
            </h1>
            <p className="text-lg text-gray-700 mb-2">
              Let's create a <strong>Project</strong> to get started.
            </p>
            <p className="text-gray-600 mb-8 leading-relaxed">
              Everything you do in Kowari lives under a <strong>Project</strong>. You might end up making a few if you're a particularly productive researcher, but let's start with one for now.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">
                  {error}
                </div>
              )}

              <input
                type="text"
                value={projectName}
                onChange={(e) => {
                  setProjectName(e.target.value)
                  setError("")
                }}
                placeholder="Project name..."
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                required
                disabled={isLoading}
              />

              <button
                type="submit"
                disabled={isLoading || !projectName.trim()}
                className="w-full py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Creating Project..." : "Create Project"}
              </button>
            </form>
          </div>

          {/* Right Section - Illustration */}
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
        </div>
      </div>
    </div>
  )
}
