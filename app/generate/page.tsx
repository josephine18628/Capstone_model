"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery, useMutation, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Brain, ArrowLeft, Lightbulb, Loader2, Bookmark, BookmarkCheck, ExternalLink, Search } from "lucide-react"

type BuildsOn = { number: number; title: string; doi: string; url: string }
type GeneratedIdea = {
  title: string
  description: string
  category: string
  complexity: string
  gap: string
  buildsOn: BuildsOn[]
}
type Gap = { gap: string; evidence: string; paperNumbers: number[] }
type IdeaResult = {
  field: string
  coverage: { totalFound: number; level: string; note: string }
  isWellStudied: boolean
  gaps: Gap[]
  ideas: GeneratedIdea[]
  papers: { title: string; crossrefTitle: string; doi: string; url: string; year?: number; reference: string }[]
}

export default function GeneratePage() {
  const router = useRouter()
  const me = useQuery(api.users.viewer)
  const generate = useAction(api.ideas.generate)
  const analyze = useAction(api.ideas.analyzeFeasibility)
  const saveIdea = useMutation(api.ideas.saveIdea)

  const [field, setField] = useState("")
  const [category, setCategory] = useState("")
  const [customInput, setCustomInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<IdeaResult | null>(null)
  const [savedTitles, setSavedTitles] = useState<Record<string, string>>({})
  const [busyTitle, setBusyTitle] = useState<string | null>(null)

  const [feasInput, setFeasInput] = useState("")
  const [feasLoading, setFeasLoading] = useState(false)
  const [feasResult, setFeasResult] = useState<any>(null)

  const handleGenerate = async () => {
    if (!field.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await generate({
        field: field.trim(),
        major: me?.major || undefined,
        category: category || undefined,
        customInput: customInput.trim() || undefined,
      })
      setResult(data as IdeaResult)
    } catch (e: any) {
      setError(e?.message?.replace(/^.*Uncaught Error: /, "") || "Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Save an idea and return its id
  const persist = async (idea: GeneratedIdea): Promise<string> => {
    if (savedTitles[idea.title]) return savedTitles[idea.title]
    const id = await saveIdea({
      title: idea.title,
      category: idea.category,
      description: idea.description,
      complexity: idea.complexity,
      major: me?.major || undefined,
      field: result?.field,
      gap: idea.gap || undefined,
      sources: idea.buildsOn,
    })
    setSavedTitles((s) => ({ ...s, [idea.title]: id as unknown as string }))
    return id as unknown as string
  }

  const handleSave = async (idea: GeneratedIdea) => {
    setBusyTitle(idea.title)
    try {
      await persist(idea)
    } catch (e: any) {
      setError(e?.message || "Could not save the idea.")
    } finally {
      setBusyTitle(null)
    }
  }

  const handleSelect = async (idea: GeneratedIdea) => {
    setBusyTitle(idea.title)
    try {
      const id = await persist(idea)
      router.push(`/project/new?ideaId=${id}`)
    } catch (e: any) {
      setError(e?.message || "Could not use this idea.")
      setBusyTitle(null)
    }
  }

  const handleFeasibility = async () => {
    if (!feasInput.trim()) return
    setFeasLoading(true)
    setFeasResult(null)
    try {
      setFeasResult(await analyze({ idea: feasInput }))
    } catch (e: any) {
      setFeasResult({ feasibility: e?.message || "Could not analyse the idea.", risks: "", suggestions: "" })
    } finally {
      setFeasLoading(false)
    }
  }

  if (me === undefined) return <div className="p-8">Loading...</div>
  if (me === null) return <div className="p-8">Please sign in.</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-red-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center space-x-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-2" />Back to Dashboard</Button>
          </Link>
          <div className="flex items-center space-x-2">
            <Brain className="h-6 w-6 text-red-800" />
            <span className="text-xl font-bold text-gray-900">Ideas and research gaps</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Find a project idea</h1>
          <p className="text-gray-600">
            Tell Kowari the field you are interested in. It looks up real, verified papers and suggests ideas that build on them.
            If the field is already well studied, it also points out gaps.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your field of interest</CardTitle>
            <CardDescription>For example: mobile money, flood prediction, renewable energy, mental health apps</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <Label htmlFor="field">Field or topic (required)</Label>
              <Input id="field" value={field} onChange={(e) => setField(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()} placeholder="Type your field of interest" />
            </div>
            <div>
              <Label htmlFor="category">Project category (optional)</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Applied">Applied: build something practical</SelectItem>
                  <SelectItem value="Thesis">Thesis: research and analysis</SelectItem>
                  <SelectItem value="Entrepreneurship">Entrepreneurship: start a business</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="customInput">Anything else Kowari should know (optional)</Label>
              <Textarea id="customInput" rows={2} value={customInput} onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Interests, tools, a place, a group of people…" />
            </div>
            <Button onClick={handleGenerate} disabled={loading || !field.trim()} className="w-full bg-red-800 hover:bg-red-900 text-white" size="lg">
              {loading ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" />Searching papers and writing ideas…</>) : (<><Lightbulb className="h-4 w-4 mr-2" />Suggest ideas</>)}
            </Button>
          </CardContent>
        </Card>

        {error && <div className="bg-red-100 text-red-800 p-3 rounded text-sm">{error}</div>}

        {result && (
          <div className="space-y-6">
            <div className="bg-white border rounded p-4 text-sm text-gray-700 space-y-1">
              <div className="font-semibold">{result.field}</div>
              <div>{result.coverage.note}</div>
              <div className="text-xs text-gray-500">Based on {result.papers.length} verified papers.</div>
            </div>

            {result.gaps.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-xl font-semibold flex items-center gap-2"><Search className="h-5 w-5" />Gaps found</h2>
                {result.gaps.map((g, i) => (
                  <div key={i} className="bg-amber-50 border border-amber-200 rounded p-3 text-sm">
                    <div className="font-medium text-gray-900">{g.gap}</div>
                    <div className="text-gray-700 mt-1">{g.evidence}</div>
                    {g.paperNumbers.length > 0 && (
                      <div className="text-xs text-gray-500 mt-1">Based on paper{g.paperNumbers.length > 1 ? "s" : ""} {g.paperNumbers.join(", ")} below</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <h2 className="text-xl font-semibold">Ideas</h2>
            {result.ideas.map((idea) => {
              const saved = !!savedTitles[idea.title]
              return (
                <Card key={idea.title}>
                  <CardHeader>
                    <CardTitle className="text-lg">{idea.title}</CardTitle>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{idea.category}</Badge>
                      <Badge variant="outline">{idea.complexity}</Badge>
                    </div>
                    <CardDescription className="text-base leading-relaxed pt-2">{idea.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {idea.gap && (
                      <div className="text-sm"><span className="font-semibold">Gap it addresses: </span>{idea.gap}</div>
                    )}
                    {idea.buildsOn.length > 0 && (
                      <div className="text-sm">
                        <div className="font-semibold mb-1">Builds on</div>
                        <ul className="list-disc pl-5 space-y-1">
                          {idea.buildsOn.map((b) => (
                            <li key={b.doi}>
                              <a href={b.url} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline break-words">
                                {b.title} <ExternalLink className="inline h-3 w-3" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="flex gap-2 pt-1">
                      <Button variant="outline" size="sm" disabled={busyTitle === idea.title || saved} onClick={() => handleSave(idea)}>
                        {saved ? (<><BookmarkCheck className="h-4 w-4 mr-1" />Saved</>) : (<><Bookmark className="h-4 w-4 mr-1" />Save</>)}
                      </Button>
                      <Button size="sm" className="bg-red-800 hover:bg-red-900 text-white" disabled={busyTitle === idea.title} onClick={() => handleSelect(idea)}>
                        {busyTitle === idea.title ? <Loader2 className="h-4 w-4 animate-spin" /> : "Use this idea"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}

            <div className="space-y-2">
              <h2 className="text-xl font-semibold">Papers used</h2>
              <ol className="list-decimal pl-5 space-y-2 text-sm">
                {result.papers.map((p) => (
                  <li key={p.doi} className="break-words">
                    {p.reference}{" "}
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">Open</a>
                  </li>
                ))}
              </ol>
              <p className="text-xs text-gray-500">
                Want more sources? <Link href="/literature" className="underline">Search verified literature</Link>.
              </p>
            </div>
          </div>
        )}

        <div className="border-t pt-6 space-y-2">
          <h2 className="text-lg font-semibold">Check an idea you already have</h2>
          <Textarea rows={3} value={feasInput} onChange={(e) => setFeasInput(e.target.value)} placeholder="Describe your project idea…" />
          <Button size="sm" variant="outline" onClick={handleFeasibility} disabled={feasLoading || !feasInput.trim()}>
            {feasLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Analyse"}
          </Button>
          {feasResult && (
            <div className="text-sm space-y-1 bg-white border rounded p-3">
              <div><span className="font-semibold">Feasibility:</span> {feasResult.feasibility}</div>
              {feasResult.risks && <div><span className="font-semibold">Risks:</span> {feasResult.risks}</div>}
              {feasResult.suggestions && <div><span className="font-semibold">Suggestions:</span> {feasResult.suggestions}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
