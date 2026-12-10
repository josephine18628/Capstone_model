/**
 * Usage records for the Kowari study.
 *
 * What is recorded
 *  - when a session starts and ends (server clock, so a student cannot alter it)
 *  - which parts of Kowari were used during the session (ideas, gaps, literature, ...)
 *
 * A session ends when the student signs out or closes the page (endSession), or
 * after 5 minutes without a heartbeat (it is then closed at the last heartbeat).
 */
import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { getCurrentUser } from "./lib/currentUser";

export const IDLE_TIMEOUT_MS = 5 * 60 * 1000;

export const PARTS = ["ideas", "gaps", "literature", "feasibility", "research", "documents", "tasks"] as const;

async function closeStaleSessions(ctx: any, userId: any, now: number, exceptId?: any) {
    const open = await ctx.db
        .query("usage_sessions")
        .withIndex("by_user", (q: any) => q.eq("user_id", userId))
        .collect();
    for (const s of open) {
        if (s._id === exceptId || s.ended_at !== undefined) continue;
        if (now - s.last_active_at > IDLE_TIMEOUT_MS) {
            await ctx.db.patch(s._id, { ended_at: s.last_active_at, ended_by: "timeout" });
        }
    }
}

async function latestOpenSession(ctx: any, userId: any, now: number) {
    const sessions = await ctx.db
        .query("usage_sessions")
        .withIndex("by_user_and_started", (q: any) => q.eq("user_id", userId))
        .order("desc")
        .take(5);
    return sessions.find((s: any) => s.ended_at === undefined && now - s.last_active_at <= IDLE_TIMEOUT_MS) ?? null;
}

async function addEvent(ctx: any, userId: any, part: string, detail: string | undefined, now: number, sessionId?: any) {
    await closeStaleSessions(ctx, userId, now);
    let session = sessionId ? await ctx.db.get(sessionId) : null;
    if (session && (session.user_id !== userId || session.ended_at !== undefined)) session = null;
    if (!session) session = await latestOpenSession(ctx, userId, now);
    let id = session?._id;
    if (!session) {
        id = await ctx.db.insert("usage_sessions", {
            user_id: userId,
            started_at: now,
            last_active_at: now,
            parts_used: [],
            event_count: 0,
        });
        session = await ctx.db.get(id);
    }
    await ctx.db.insert("usage_events", { session_id: id, user_id: userId, part, detail, at: now });
    const parts = session.parts_used.includes(part) ? session.parts_used : [...session.parts_used, part];
    await ctx.db.patch(id, { last_active_at: now, parts_used: parts, event_count: session.event_count + 1 });
    return id;
}

/** Start a new session. Any session of this user that went quiet is closed first. */
export const startSession = mutation({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Not authenticated");
        const now = Date.now();
        await closeStaleSessions(ctx, user._id, now);
        // Re-use a session that is still live (for example after a page refresh)
        const live = await latestOpenSession(ctx, user._id, now);
        if (live) {
            await ctx.db.patch(live._id, { last_active_at: now });
            return live._id;
        }
        return await ctx.db.insert("usage_sessions", {
            user_id: user._id,
            started_at: now,
            last_active_at: now,
            parts_used: [],
            event_count: 0,
        });
    },
});

export const heartbeat = mutation({
    args: { sessionId: v.id("usage_sessions") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) return null;
        const s = await ctx.db.get(args.sessionId);
        if (!s || s.user_id !== user._id || s.ended_at !== undefined) return null;
        await ctx.db.patch(s._id, { last_active_at: Date.now() });
        return s._id;
    },
});

export const endSession = mutation({
    args: { sessionId: v.id("usage_sessions") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) return null;
        const s = await ctx.db.get(args.sessionId);
        if (!s || s.user_id !== user._id || s.ended_at !== undefined) return null;
        const now = Date.now();
        await ctx.db.patch(s._id, { ended_at: now, ended_by: "user", last_active_at: now });
        return s._id;
    },
});

/** Record that a part of Kowari was used (called from the pages). */
export const logPart = mutation({
    args: {
        part: v.string(),
        detail: v.optional(v.string()),
        sessionId: v.optional(v.id("usage_sessions")),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Not authenticated");
        return await addEvent(ctx, user._id, args.part, args.detail, Date.now(), args.sessionId);
    },
});

/** Same, for backend actions (ideas, literature) that already know the user. */
export const logPartForUser = internalMutation({
    args: { userId: v.id("users"), part: v.string(), detail: v.optional(v.string()) },
    handler: async (ctx, args) => {
        return await addEvent(ctx, args.userId, args.part, args.detail, Date.now());
    },
});

function summarise(s: any) {
    const end = s.ended_at ?? s.last_active_at;
    return {
        id: s._id,
        started_at: s.started_at,
        ended_at: s.ended_at ?? null,
        last_active_at: s.last_active_at,
        ended_by: s.ended_by ?? (s.ended_at === undefined ? "open" : "user"),
        duration_ms: Math.max(0, end - s.started_at),
        parts_used: s.parts_used,
        event_count: s.event_count,
    };
}

/** The signed-in student's own sessions, newest first. */
export const getMySessions = query({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) return [];
        const sessions = await ctx.db
            .query("usage_sessions")
            .withIndex("by_user_and_started", (q: any) => q.eq("user_id", user._id))
            .order("desc")
            .take(100);
        return sessions.map(summarise);
    },
});

/**
 * All sessions and events, for the researcher only.
 * Set RESEARCHER_EMAILS in the Convex dashboard (comma separated).
 */
export const exportAll = query({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        const allowed = (process.env.RESEARCHER_EMAILS ?? "")
            .split(",")
            .map((e) => e.trim().toLowerCase())
            .filter(Boolean);
        if (!user || !allowed.includes(String(user.email).toLowerCase())) {
            throw new Error("Not allowed");
        }
        const sessions = await ctx.db.query("usage_sessions").collect();
        const out = [];
        for (const s of sessions) {
            const events = await ctx.db
                .query("usage_events")
                .withIndex("by_session", (q: any) => q.eq("session_id", s._id))
                .collect();
            const u = await ctx.db.get(s.user_id);
            out.push({
                user_email: u?.email ?? null,
                ...summarise(s),
                events: events.map((e: any) => ({ part: e.part, detail: e.detail ?? null, at: e.at })),
            });
        }
        return out;
    },
});
