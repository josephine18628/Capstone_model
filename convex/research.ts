/**
 * Research library for a project (needs sign-in).
 * For the public Explore feature see publicResearch.ts.
 *
 * "AI Research" now searches OpenAlex, Semantic Scholar and Crossref and keeps
 * only papers whose DOI Crossref confirms, so every saved item is a real
 * publication a student can open at https://doi.org/<doi>.
 */
import { action, query, internalMutation } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";
import { searchVerifiedLiterature } from "./lib/literatureCore";
import { literatureOptions } from "./lib/options";

export const saveSession = internalMutation({
    args: {
        projectId: v.id("projects"),
        query: v.string(),
        sessionName: v.string(),
        userId: v.id("users"),
        items: v.array(
            v.object({
                title: v.string(),
                content: v.string(),
                url: v.string(),
                source_type: v.string(),
                authors: v.array(v.string()),
                year: v.optional(v.number()),
                venue: v.optional(v.string()),
                doi: v.string(),
                reference: v.string(),
                found_in: v.array(v.string()),
                citation_count: v.optional(v.number()),
            }),
        ),
    },
    handler: async (ctx, args) => {
        const now = new Date().toISOString();
        const sessionId = await ctx.db.insert("research_sessions", {
            project_id: args.projectId,
            query: args.query,
            session_name: args.sessionName,
            status: "completed",
            created_by: args.userId,
            created_at: now,
        });
        for (const item of args.items) {
            await ctx.db.insert("research_items", {
                research_session_id: sessionId,
                title: item.title,
                content: item.content,
                url: item.url,
                source_type: item.source_type,
                authors: item.authors,
                year: item.year,
                venue: item.venue,
                doi: item.doi,
                reference: item.reference,
                verified: true,
                verified_by: "Crossref",
                found_in: item.found_in,
                citation_count: item.citation_count,
                created_at: now,
            });
        }
        return sessionId;
    },
});

export const getSessions = query({
    args: { projectId: v.id("projects") },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId) return [];

        const sessions = await ctx.db
            .query("research_sessions")
            .withIndex("by_project", (q) => q.eq("project_id", args.projectId))
            .order("desc")
            .collect();

        return await Promise.all(
            sessions.map(async (session) => {
                const items = await ctx.db
                    .query("research_items")
                    .withIndex("by_session", (q) => q.eq("research_session_id", session._id))
                    .collect();
                return {
                    id: session._id,
                    _id: session._id,
                    session_name: session.session_name || session.query,
                    query: session.query,
                    created_at: session.created_at,
                    research_items: items.map((i) => ({
                        id: i._id,
                        _id: i._id,
                        title: i.title,
                        url: i.url || "",
                        content: i.content || "",
                        source_type: i.source_type || "academic",
                        notes: i.notes,
                        doi: i.doi,
                        year: i.year,
                        venue: i.venue,
                        reference: i.reference,
                        verified: i.verified ?? false,
                        authors: Array.isArray(i.authors) ? i.authors : i.authors ? [i.authors] : [],
                        created_at: i.created_at,
                    })),
                };
            }),
        );
    },
});

export const performResearch = action({
    args: {
        projectId: v.id("projects"),
        query: v.string(),
        sessionName: v.string(),
    },
    handler: async (ctx, args) => {
        const me: any = await ctx.runQuery(api.users.viewer, {});
        if (!me) throw new Error("Unauthorized");

        const result = await searchVerifiedLiterature(args.query, literatureOptions(10));
        const items = result.papers.map((p) => ({
            title: p.crossrefTitle,
            content: p.abstract ?? p.reference,
            url: p.url,
            source_type: "academic",
            authors: p.authors,
            year: p.year,
            venue: p.venue,
            doi: p.doi,
            reference: p.reference,
            found_in: p.sources,
            citation_count: p.citationCount,
        }));

        await ctx.runMutation(internal.research.saveSession, {
            projectId: args.projectId,
            query: args.query,
            sessionName: args.sessionName,
            userId: me._id,
            items,
        });
        await ctx.runMutation(internal.usage.logPartForUser, {
            userId: me._id,
            part: "literature",
            detail: `project research: ${items.length} verified for "${args.query.slice(0, 80)}"`,
        });

        return { success: true, verified: items.length, stats: result.stats, coverage: result.coverage };
    },
});
