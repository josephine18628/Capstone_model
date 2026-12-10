/**
 * Tells Convex to trust the tokens issued by Better Auth (running in the Convex
 * Better Auth component).
 */
import { getAuthConfigProvider } from "@convex-dev/better-auth/auth-config";
import type { AuthConfig } from "convex/server";

export default {
    providers: [getAuthConfigProvider()],
} satisfies AuthConfig;
