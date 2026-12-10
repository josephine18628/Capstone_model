"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Lightbulb, Settings, Grid } from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { authClient } from "@/lib/auth";
import { endUsageSession } from "@/components/session-support";

interface TeamMember {
  id: string // Changed to string for Convex ID
  name: string
  avatarUrl?: string
  role?: string
}

interface Project {
  _id: string // Changed to match Convex ID
  slug?: string
  title: string
  category: "Entrepreneurship" | "Thesis" | "Applied"
  status: "Planning" | "In Progress" | "Review" | "Completed"
  progress: number
  lastUpdated: string // ISO string
  teamMembers?: TeamMember[]
  createdAt?: string
  tags?: string[]
}

export default function DashboardPage() {
  const router = useRouter()
  const { signOut } = authClient;

  // Convex queries
  const user = useQuery(api.users.viewer);
  const rawProjects = useQuery(api.projects.getProjects);

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState("lastUpdated")
  const [profileUser, setProfileUser] = useState<TeamMember | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)

  // Loading state
  if (user === undefined || rawProjects === undefined) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-800 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Not authenticated or no profile
  if (user === null) {
    // Ideally middleware handles this, but as a fallback:
    // If user is null (not logged in), they should be redirected.
    // If user is logged in but has no profile data, show onboarding.
    // Since `api.users.viewer` returns the user document, if it's null, we might be unauthenticated.
    // Let's assume unauthenticated for now.
    // Check if we can redirect here or show a login message.
    // For now, let's just return null and let middleware/auth wrapper handle it,
    // or show a specific "Please log in" message if it persists.
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please sign in to access the dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login">
              <Button className="w-full">Sign In</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if profile is complete (using essential fields)
  // The `api.users.viewer` returns the user doc.
  // We can check if `university` or `major` is set to determine if onboarding is needed.
  if (!user.university || !user.major) {
    router.push('/onboarding?message=Please complete your profile to continue');
    return null;
  }

  // Process projects
  const projects = rawProjects.map((p: any) => ({
    _id: p._id,
    slug: p.slug,
    title: p.title,
    category: "Applied" as const, // Placeholder logic
    status: "Planning" as string, // Placeholder logic
    progress: 0,
    lastUpdated: p.created_at || new Date().toISOString(),
    createdAt: p.created_at || new Date().toISOString(),
    tags: [],
    // isOwner field is available in p.isOwner if needed for UI
  }));


  // Color mapping for projects
  const getProjectColor = (index: number) => {
    const colors = [
      { bg: "bg-pink-100", text: "text-pink-600" },
      { bg: "bg-orange-100", text: "text-orange-600" },
      { bg: "bg-purple-100", text: "text-purple-600" },
      { bg: "bg-green-100", text: "text-green-600" },
      { bg: "bg-blue-100", text: "text-blue-600" },
      { bg: "bg-yellow-100", text: "text-yellow-600" },
    ]
    return colors[index % colors.length]
  }

  const categories = [
    { id: "all", label: "All", icon: Grid, active: true },
    { id: "thesis", label: "Thesis", icon: BookOpen },
    { id: "applied", label: "Applied", icon: Lightbulb }
  ]

  const handleSignOut = async () => {
    await endUsageSession();
    await signOut();
    router.push("/");
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gray-50 flex">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-8">
            {/* Header */}
            <h1 className="text-4xl font-bold text-black mb-8">Explore Capstone Projects</h1>

            {/* Category Filters */}
            <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2">
              {categories.map((cat) => {
                const Icon = cat.icon
                return (
                  <button
                    key={cat.id}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${cat.active
                      ? "bg-black text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                  >
                    <Icon className="h-4 w-4" />
                    {cat.label}
                  </button>
                )
              })}
            </div>

            {/* My Projects Section */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-black mb-6">My Projects</h2>
              {projects.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">No projects yet</p>
                  <Link href="/create-project">
                    <Button className="bg-black hover:bg-gray-800 text-white">
                      Create Your First Project
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {projects.map((project, index) => {
                    const colors = getProjectColor(index)
                    return (
                      <Link key={project._id} href={`/project/${project.slug || project._id}`}>
                        <div
                          className={`${colors.bg} rounded-2xl p-6 cursor-pointer hover:shadow-lg transition-shadow`}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-700 px-3 py-1 bg-white/50 rounded-full">{project.category}</span>
                            </div>
                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${project.status === "In Progress" ? "bg-blue-100 text-blue-700" :
                              project.status === "Review" ? "bg-yellow-100 text-yellow-700" :
                                project.status === "Planning" ? "bg-gray-100 text-gray-700" :
                                  "bg-green-100 text-green-700"
                              }`}>
                              {project.status}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-black">{project.title}</h3>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-80 bg-gray-200 p-6 overflow-y-auto">
          {/* Top Icons */}
          <div className="flex justify-end gap-4 mb-6">
            <button>
              <Settings className="h-5 w-5 text-gray-700" />
            </button>
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-700 hover:text-gray-900 transition-colors"
            >
              Sign Out
            </button>
          </div>

          {/* User Profile */}
          <div className="text-center mb-8">
            <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-white">
              <AvatarImage src={user.image} alt={user.name} />
              <AvatarFallback className="text-2xl">{user.name?.charAt(0) || user.email?.charAt(0)}</AvatarFallback>
            </Avatar>
            <h3 className="text-xl font-bold text-black">{user.name || "User"}</h3>
            <p className="text-sm text-gray-600">{user.major}</p>
          </div>

          {/* Kowari tools */}
          <div className="space-y-2 mb-8">
            <Link href="/generate" className="block rounded-lg bg-black text-white text-sm font-medium px-4 py-3 text-center hover:bg-gray-800">
              Ideas and research gaps
            </Link>
            <Link href="/literature" className="block rounded-lg bg-black text-white text-sm font-medium px-4 py-3 text-center hover:bg-gray-800">
              Find verified literature
            </Link>
            <Link href="/usage" className="block rounded-lg bg-white text-black text-sm font-medium px-4 py-3 text-center hover:bg-gray-100">
              My Kowari sessions
            </Link>
          </div>


        </div>

        {/* User Profile Modal */}
        <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
          <DialogContent>
            {profileUser && (
              <div className="flex flex-col items-center gap-2">
                <Avatar className="h-16 w-16 border-2 border-gray-300">
                  <AvatarImage src={profileUser.avatarUrl} alt={profileUser.name} />
                  <AvatarFallback>{profileUser.name[0]}</AvatarFallback>
                </Avatar>
                <DialogTitle>{profileUser.name}</DialogTitle>
                <DialogDescription className="text-sm text-gray-600">{profileUser.role || "Teammate"}</DialogDescription>
                <div className="text-xs text-gray-500">Email: {profileUser.name.toLowerCase()}@example.com</div>
                <div className="text-xs text-gray-500">Last active: 2 hours ago</div>
                <div className="mt-2 w-full">
                  <div className="font-semibold text-xs mb-1">Assigned Projects:</div>
                  <ul className="list-disc pl-4 text-xs text-gray-700">
                    {projects.filter((p: any) => p.teamMembers?.some((tm: any) => tm.id === profileUser.id)).map(p => (
                      <li key={p._id}>{p.title}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  )
}
