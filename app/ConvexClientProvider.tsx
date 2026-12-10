"use client";

import { ConvexReactClient } from "convex/react";
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import { ReactNode } from "react";
import { authClient } from "@/lib/auth";
import { SessionSupport } from "@/components/session-support";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
    return (
        <ConvexBetterAuthProvider client={convex} authClient={authClient}>
            <SessionSupport />
            {children}
        </ConvexBetterAuthProvider>
    );
}
