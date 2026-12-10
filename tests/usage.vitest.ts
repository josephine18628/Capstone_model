import { convexTest } from "convex-test"
import { test, expect, vi, beforeEach, afterEach } from "vitest"
import schema from "../convex/schema"
import { api } from "../convex/_generated/api"

const modules = import.meta.glob(["../convex/**/*.ts", "../convex/**/*.js", "!../convex/**/*.d.ts"])

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-10T10:00:00Z")) })
afterEach(() => { vi.useRealTimers() })

async function setup() {
  const t = convexTest(schema, modules)
  await t.run(async (ctx) => {
    await ctx.db.insert("users", { email: "s@ashesi.edu.gh", name: "Student" } as any)
  })
  return t.withIdentity({ email: "s@ashesi.edu.gh", subject: "auth|1" })
}

test("CHECK 4: session record matches a timed test", async () => {
  const t = await setup()
  const id = await t.mutation(api.usage.startSession, {})
  vi.advanceTimersByTime(2 * 60 * 1000)              // 2 minutes in
  await t.mutation(api.usage.heartbeat, { sessionId: id })
  await t.mutation(api.usage.logPart, { part: "literature", detail: "search" })
  vi.advanceTimersByTime(3 * 60 * 1000)              // 5 minutes in
  await t.mutation(api.usage.logPart, { part: "ideas" })
  vi.advanceTimersByTime(60 * 1000)                  // 6 minutes in
  await t.mutation(api.usage.endSession, { sessionId: id })

  const [s] = await t.query(api.usage.getMySessions, {})
  expect(s.duration_ms).toBe(6 * 60 * 1000)
  expect(s.parts_used.sort()).toEqual(["ideas", "literature"])
  expect(s.event_count).toBe(2)
  expect(s.ended_by).toBe("user")
})

test("a session left idle is closed at the last activity, not at the next login", async () => {
  const t = await setup()
  const id = await t.mutation(api.usage.startSession, {})
  vi.advanceTimersByTime(4 * 60 * 1000)
  await t.mutation(api.usage.heartbeat, { sessionId: id })
  vi.advanceTimersByTime(60 * 60 * 1000)             // student walks away for an hour
  await t.mutation(api.usage.startSession, {})
  const sessions = await t.query(api.usage.getMySessions, {})
  expect(sessions).toHaveLength(2)
  const old = sessions.find((s: any) => s.ended_by === "timeout")!
  expect(old.duration_ms).toBe(4 * 60 * 1000)
})

test("another student cannot end my session", async () => {
  const t0 = convexTest(schema, modules)
  await t0.run(async (ctx) => {
    await ctx.db.insert("users", { email: "a@x.com", name: "A" } as any)
    await ctx.db.insert("users", { email: "b@x.com", name: "B" } as any)
  })
  const a = t0.withIdentity({ email: "a@x.com", subject: "1" })
  const b = t0.withIdentity({ email: "b@x.com", subject: "2" })
  const id = await a.mutation(api.usage.startSession, {})
  expect(await b.mutation(api.usage.endSession, { sessionId: id })).toBeNull()
})
