/**
 * Better Auth running inside Convex (component version).
 *
 * Better Auth keeps its own users, sessions and accounts in the component.
 * Kowari's own profile (major, university, ...) lives in the `users` table and
 * is created by `users.ensureProfile` right after sign-in.
 */
import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import authConfig from "./auth.config";

const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

export const authComponent = createClient<DataModel>(components.betterAuth);

export const createAuth = (ctx: GenericCtx<DataModel>) =>
    betterAuth({
        baseURL: siteUrl,
        trustedOrigins: [siteUrl],
        database: authComponent.adapter(ctx),
        emailAndPassword: {
            enabled: true,
            requireEmailVerification: false,
        },
        plugins: [convex({ authConfig })],
    });
