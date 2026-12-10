"use client"

import { useState } from "react"
import Link from "next/link"
import { useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, BookOpen, CheckCircle2, ExternalLink, Loader2, Copy } from "lucide-react"

type Paper = {
  title: string
  crossrefTitle: string
  authors: string[]
  year?: number
  venue?: string
  doi: string
  url: string
  citationCount?: number
  abstract?: string
  sources: string[]
  reference: string
}

type Result = {
  query: string
  papers: Paper[]
  stats: { candidates: number; withDoi: number; verified: number; rejected: number; unchecked: number }
  sources: { source: string; ok: boolean; count: number; error?: string }[]
  coverage: { totalFound: number; level: string; note: string }
}

export default function LiteraturePage() {
  const search = useAction(api.literature.search)
  const verify = useAction(api.literature.verifyReference)

  const [topic, setTopic] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  // Check a reference the student already has
  const [doi, setDoi] = useState("")
  const [title, setTitle] = useState("")
  const [checking, setChecking] = useState(false)
  const [checkResult, setCheckResult] = useState<any>(null)

  const runSearch = async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError(null)
    try {
      setResult((await search({ topic, limit: 10 })) as Result)
    } catch (e: any) {
      setResult(null)
      setError(e?.message?.replace(/^.*Uncaught Error: /, "") || "Search failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const runCheck = async () => {
    if (!doi.trim() || !title.trim()) return
    setChecking(true)
    setCheckResult(null)
    try {
      setCheckResult(await verify({ doi, title }))
    } catch (e: any) {
      setCheckResult({ verified: false, reason: e?.message || "Check failed" })
    } finally {
      setChecking(false)
    }
  }

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      /* clipboard not available */
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-2" />Dashboard</Button>
          </Link>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            <span className="text-xl font-bold">Verified literature</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold mb-2">Find real sources for your topic</h1>
          <p className="text-gray-600 text-sm">
            Kowari searches OpenAlex, Semantic Scholar and Crossref. Every paper shown has a DOI that Crossref confirmed,
            so you can open it and check it yourself. Papers that cannot be confirmed are left out.
          </p>
        </div>

        <div className="flex gap-2">
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch()}
            placeholder="Topic, for example: mobile money adoption among smallholder farmers in Ghana"
          />
          <Button onClick={runSearch} disabled={loading || !topic.trim()} className="bg-black text-white">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-800 text-sm rounded p-3">{error}</div>}

        {result && (
          <div className="space-y-4">
            <div className="text-sm text-gray-700 bg-white border rounded p-4 space-y-1">
              <div><span className="font-semibold">{result.papers.length}</span> verified papers shown.
                {" "}{result.stats.rejected > 0 && <>{result.stats.rejected} rejected because Crossref could not match them. </>}
                {result.stats.unchecked > 0 && <>{result.stats.unchecked} could not be checked right now. </>}
              </div>
              <div>{result.coverage.note}</div>
              <div className="text-xs text-gray-500">
                Sources: {result.sources.map((s) => `${s.source} ${s.ok ? `(${s.count})` : "(unavailable)"}`).join(" · ")}
              </div>
            </div>

            {result.papers.length === 0 && (
              <div className="text-gray-600 text-sm">No verified papers found. Try wording the topic differently.</div>
            )}

            {result.papers.map((p) => (
              <Card key={p.doi}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base leading-snug">{p.crossrefTitle}</CardTitle>
                  <div className="text-sm text-gray-600">
                    {p.authors.slice(0, 4).join(", ")}{p.authors.length > 4 ? " et al." : ""}
                    {p.year ? ` · ${p.year}` : ""}{p.venue ? ` · ${p.venue}` : ""}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {p.abstract && <p className="text-sm text-gray-700 line-clamp-3">{p.abstract}</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="h-3 w-3 mr-1" />Verified in Crossref</Badge>
                    {p.sources.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
                    {typeof p.citationCount === "number" && <Badge variant="outline">{p.citationCount} citations</Badge>}
                  </div>
                  <div className="text-xs text-gray-600 bg-gray-50 border rounded p-2 break-words">{p.reference}</div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a href={p.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3 w-3 mr-1" />Open paper</a>
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => copy(p.reference, p.doi)}>
                      <Copy className="h-3 w-3 mr-1" />{copied === p.doi ? "Copied" : "Copy reference"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="border-t pt-8 space-y-3">
          <h2 className="text-lg font-semibold">Check a reference you already have</h2>
          <p className="text-sm text-gray-600">Paste the DOI and the title. Kowari looks the DOI up in Crossref and compares the title.</p>
          <Input value={doi} onChange={(e) => setDoi(e.target.value)} placeholder="DOI, for example 10.1000/xyz123" />
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title of the paper" />
          <Button onClick={runCheck} disabled={checking || !doi.trim() || !title.trim()} variant="outline">
            {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check reference"}
          </Button>
          {checkResult && (
            <div className={`text-sm rounded p-3 border ${checkResult.verified ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}>
              {checkResult.verified ? (
                <>Verified. Crossref lists it as “{checkResult.crossrefTitle}”. <a className="underline" href={checkResult.url} target="_blank" rel="noopener noreferrer">Open</a></>
              ) : checkResult.reason}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
