import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUser } from "./lib/currentUser";

/**
 * The signed-in person's Kowari profile, or null.
 * It is null for a moment after first sign-in, until ensureProfile has run.
 */
export const viewer = query({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        return (user as import("./_generated/dataModel").Doc<"users"> | null) ?? null;
    },
});

/**
 * Create the profile row on first sign-in (and keep name and e-mail in step).
 * The app calls this once the browser has a valid Better Auth token.
 */
export const ensureProfile = mutation({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity?.email) throw new Error("Not authenticated");

        const existing = await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", identity.email!))
            .unique();

        const now = Date.now();
        if (existing) {
            const patch: Record<string, any> = {};
            if (existing.auth_id !== identity.subject) patch.auth_id = identity.subject;
            if (identity.name && existing.name !== identity.name) patch.name = identity.name;
            if (Object.keys(patch).length > 0) await ctx.db.patch(existing._id, patch);
            return existing._id;
        }
        return await ctx.db.insert("users", {
            name: identity.name || identity.email.split("@")[0],
            email: identity.email,
            auth_id: identity.subject,
            emailVerified: false,
            created_at: new Date(now).toISOString(),
            updated_at: new Date(now).toISOString(),
            createdAt: now,
            updatedAt: now,
        });
    },
});

/** Authentication status and user info (for testing and debugging). */
export const whoAmI = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return { authenticated: false, identity: null, user: null };
        const user = await getCurrentUser(ctx);
        return {
            authenticated: true,
            identity: { subject: identity.subject, email: identity.email, name: identity.name },
            user: user
                ? {
                      id: user._id,
                      email: user.email,
                      name: user.name,
                      university: user.university,
                      major: user.major,
                      academic_year: user.academic_year,
                  }
                : null,
        };
    },
});

/** Update the current user's profile */
export const update = mutation({
    args: {
        major: v.optional(v.union(v.string(), v.null())),
        academic_year: v.optional(v.union(v.string(), v.null())),
        university: v.optional(v.union(v.string(), v.null())),
        additional_info: v.optional(v.union(v.string(), v.null())),
        name: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("User not found");

        const updateData: Record<string, any> = {};
        if (args.major !== undefined) updateData.major = args.major;
        if (args.academic_year !== undefined) updateData.academic_year = args.academic_year;
        if (args.university !== undefined) updateData.university = args.university;
        if (args.additional_info !== undefined) updateData.additional_info = args.additional_info;
        if (args.name !== undefined) updateData.name = args.name;
        updateData.updatedAt = Date.now();
        updateData.updated_at = new Date().toISOString();

        await ctx.db.patch(user._id, updateData);
    },
});
