/**
 * Better Auth client. Requests go to /api/auth/* on this site, which the Next.js
 * route (app/api/auth/[...all]/route.ts) forwards to Better Auth running in Convex.
 */
import { createAuthClient } from "better-auth/react";
import { convexClient } from "@convex-dev/better-auth/client/plugins";

export const authClient = createAuthClient({
    plugins: [convexClient()],
});

export const { signIn, signUp, useSession, signOut } = authClient;
