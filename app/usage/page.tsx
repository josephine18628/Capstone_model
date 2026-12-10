"use client"

import Link from "next/link"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"

function minutes(ms: number) {
  const m = Math.floor(ms / 60000)
  const s = Math.round((ms % 60000) / 1000)
  return `${m} min ${s} s`
}

export default function UsagePage() {
  const sessions = useQuery(api.usage.getMySessions)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4 mr-2" />Dashboard</Button>
          </Link>
          <span className="text-xl font-bold">My Kowari sessions</span>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-4">
        <p className="text-sm text-gray-600">
          Kowari records when each session starts and ends and which parts you used. Times come from the server clock.
          A session ends when you sign out, close the page, or stay inactive for 5 minutes.
        </p>
        {sessions === undefined && <div className="text-gray-500">Loading…</div>}
        {sessions && sessions.length === 0 && <div className="text-gray-500">No sessions recorded yet.</div>}
        {sessions?.map((s: any) => (
          <Card key={s.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {new Date(s.started_at).toLocaleString()} · {minutes(s.duration_ms)}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 items-center text-sm">
              <Badge variant="outline">{s.ended_by === "open" ? "in progress" : s.ended_by === "timeout" ? "ended after inactivity" : "ended"}</Badge>
              {s.parts_used.length === 0 ? <span className="text-gray-500">No parts used</span> : s.parts_used.map((p: string) => <Badge key={p}>{p}</Badge>)}
              <span className="text-gray-500">{s.event_count} actions</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
