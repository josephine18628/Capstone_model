/**
 * Resolve the signed-in person's Kowari profile inside a Convex query or mutation.
 *
 * The old code called `auth.getUserId(ctx)`, but `auth` is the Better Auth
 * instance and has no such method, so every function that used it threw.
 *
 * Better Auth keeps its own user record in the auth component. The profile row
 * in our `users` table is matched on the e-mail address in the token. The row
 * is created by `users.ensureProfile` right after sign-in.
 */
export async function getCurrentUser(ctx: { auth: any; db: any }) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity?.email) return null;
    return await ctx.db
        .query("users")
        .withIndex("by_email", (q: any) => q.eq("email", identity.email))
        .unique();
}

export async function getCurrentUserId(ctx: { auth: any; db: any }) {
    const user = await getCurrentUser(ctx);
    return user ? user._id : null;
}
