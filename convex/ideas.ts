import { action, mutation, query } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { searchVerifiedLiterature } from "./lib/literatureCore";
import { generateIdeas as generateIdeasFromLiterature, assessFeasibility } from "./lib/ideasCore";
import { literatureOptions, modelOptions } from "./lib/options";
import { v } from "convex/values";

// Helper to get authenticated user
async function getAuthenticatedUser(ctx: any) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    let user = await ctx.db.query("users").withIndex("by_email", (q: any) => q.eq("email", identity.email)).unique();
    return user;
}

export const getIdea = query({
    args: { ideaId: v.string() },
    handler: async (ctx, args) => {
        try {
            const normalizedId = ctx.db.normalizeId("ideas", args.ideaId);
            if (normalizedId) {
                return await ctx.db.get(normalizedId);
            }
        } catch (e) {
            // invalid id
        }
        return null;
    },
});

export const list = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("ideas").collect();
    },
});

export const getUserIdeas = query({
    args: {},
    handler: async (ctx) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) return [];

        const userIdeas = await ctx.db.query("user_ideas")
            .withIndex("by_user", (q) => q.eq("user_id", user._id))
            .collect();

        const ideas = await Promise.all(userIdeas.map(async (ui) => {
            return await ctx.db.get(ui.idea_id);
        }));

        // Filter out nulls and reshape if needed
        return ideas.filter(i => i !== null).map(idea => ({
            ...idea,
            id: idea?._id, // Ensure ID is available as 'id' for frontend
        }));
    },
});

export const saveIdea = mutation({
    args: {
        title: v.string(),
        category: v.string(),
        description: v.string(),
        complexity: v.string(),
        validationScore: v.optional(v.number()),
        tavily: v.optional(v.any()), // Can be object or string or null
        major: v.optional(v.string()),
        field: v.optional(v.string()),
        gap: v.optional(v.string()),
        sources: v.optional(v.any()),
        id: v.optional(v.string()), // Optional existing idea ID
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) throw new Error("Not authenticated");

        let ideaId: any;

        // If 'id' is provided and valid, verify it exists. 
        // Logic in frontend: if (idea.id) ... insert into user_ideas
        // Backend logic: ensure idea exists.
        if (args.id) {
            const normalizedId = ctx.db.normalizeId("ideas", args.id);
            if (normalizedId) {
                const existing = await ctx.db.get(normalizedId);
                if (existing) {
                    ideaId = normalizedId;
                }
            }
        }

        if (!ideaId) {
            // Create new idea
            ideaId = await ctx.db.insert("ideas", {
                title: args.title,
                category: args.category,
                description: args.description,
                complexity: args.complexity,
                validationscore: args.validationScore,
                tavily: args.tavily,
                major: args.major,
                field: args.field,
                gap: args.gap,
                sources: args.sources,
                created_at: new Date().toISOString(),
            });
        }

        // Check if already saved
        const existingSave = await ctx.db.query("user_ideas")
            .withIndex("by_user_and_idea", q => q.eq("user_id", user._id).eq("idea_id", ideaId))
            .unique();

        if (!existingSave) {
            await ctx.db.insert("user_ideas", {
                user_id: user._id,
                idea_id: ideaId,
                created_at: new Date().toISOString(),
            });
        }

        return ideaId;
    },
});

export const unsaveIdea = mutation({
    args: { ideaId: v.id("ideas") },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) throw new Error("Not authenticated");

        const saved = await ctx.db.query("user_ideas")
            .withIndex("by_user_and_idea", q => q.eq("user_id", user._id).eq("idea_id", args.ideaId))
            .unique();

        if (saved) {
            await ctx.db.delete(saved._id);
        }
    },
});

/**
 * Idea support and gap finding.
 *
 * The student gives a field of interest. Kowari finds real, verified papers on
 * it, then asks the model for project ideas that build on those papers. For a
 * field that is already well studied it also names research gaps and every idea
 * must address one. Nothing here is a mock: if the model or the scholarly
 * sources cannot be reached the action throws a clear error.
 */
export const generate = action({
    args: {
        field: v.string(),
        major: v.optional(v.string()),
        category: v.optional(v.string()),
        customInput: v.optional(v.string()),
        count: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const me: any = await ctx.runQuery(api.users.viewer, {});
        if (!me) throw new Error("Please sign in to generate ideas");

        const field = args.field.trim();
        const query = [field, args.customInput?.trim()].filter(Boolean).join(" ").slice(0, 200);
        const lit = await searchVerifiedLiterature(query, literatureOptions(8));
        const result = await generateIdeasFromLiterature(
            { field, major: args.major, category: args.category, customInput: args.customInput, count: args.count },
            lit,
            modelOptions(),
        );

        await ctx.runMutation(internal.usage.logPartForUser, {
            userId: me._id,
            part: "ideas",
            detail: `${result.ideas.length} ideas for "${field.slice(0, 80)}"`,
        });
        if (result.gaps.length > 0) {
            await ctx.runMutation(internal.usage.logPartForUser, {
                userId: me._id,
                part: "gaps",
                detail: `${result.gaps.length} gaps (${result.coverage.level})`,
            });
        }
        return result;
    },
});

/** Feasibility check for an idea the student has written. */
export const analyzeFeasibility = action({
    args: { idea: v.string() },
    handler: async (ctx, args) => {
        const me: any = await ctx.runQuery(api.users.viewer, {});
        if (!me) throw new Error("Please sign in");
        const result = await assessFeasibility(args.idea, modelOptions());
        await ctx.runMutation(internal.usage.logPartForUser, {
            userId: me._id,
            part: "feasibility",
            detail: args.idea.slice(0, 80),
        });
        return result;
    },
});
