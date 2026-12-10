"use client";

/**
 * Runs once for every signed-in visitor:
 *  1. creates the Kowari profile row after first sign-in (users.ensureProfile)
 *  2. records the usage session: start, heartbeats while the student is active,
 *     and end on sign-out, page close or 5 minutes of inactivity
 */
import { useEffect, useRef } from "react";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

const HEARTBEAT_MS = 30_000;
const ACTIVE_WINDOW_MS = 5 * 60_000;

export function SessionSupport() {
    const { isAuthenticated } = useConvexAuth();
    const ensureProfile = useMutation(api.users.ensureProfile);
    const startSession = useMutation(api.usage.startSession);
    const heartbeat = useMutation(api.usage.heartbeat);
    const endSession = useMutation(api.usage.endSession);

    const sessionId = useRef<any>(null);
    const lastActivity = useRef<number>(Date.now());

    useEffect(() => {
        if (!isAuthenticated) return;
        let cancelled = false;
        let timer: ReturnType<typeof setInterval> | undefined;

        const markActive = () => {
            lastActivity.current = Date.now();
        };
        const end = async () => {
            const id = sessionId.current;
            sessionId.current = null;
            if (id) {
                try {
                    await endSession({ sessionId: id });
                } catch {
                    /* the server closes quiet sessions after 5 minutes anyway */
                }
            }
        };
        const onPageHide = () => {
            void end();
        };
        const onSignOut = () => end();

        (async () => {
            try {
                await ensureProfile({});
                const id = await startSession({});
                if (cancelled) return;
                sessionId.current = id;
                timer = setInterval(() => {
                    if (!sessionId.current) return;
                    // Only count time while the student is really using the page
                    if (document.visibilityState !== "visible") return;
                    if (Date.now() - lastActivity.current > ACTIVE_WINDOW_MS) return;
                    void heartbeat({ sessionId: sessionId.current }).catch(() => {});
                }, HEARTBEAT_MS);
            } catch (e) {
                console.error("Could not start usage session", e);
            }
        })();

        for (const ev of ["mousemove", "keydown", "click", "scroll", "touchstart"]) {
            window.addEventListener(ev, markActive, { passive: true });
        }
        window.addEventListener("pagehide", onPageHide);
        window.addEventListener("kowari:end-session", onSignOut as any);

        return () => {
            cancelled = true;
            if (timer) clearInterval(timer);
            for (const ev of ["mousemove", "keydown", "click", "scroll", "touchstart"]) {
                window.removeEventListener(ev, markActive);
            }
            window.removeEventListener("pagehide", onPageHide);
            window.removeEventListener("kowari:end-session", onSignOut as any);
            void end();
        };
    }, [isAuthenticated, ensureProfile, startSession, heartbeat, endSession]);

    return null;
}

/** Call before signing out so the session end time is exact. */
export async function endUsageSession() {
    window.dispatchEvent(new Event("kowari:end-session"));
    // give the mutation a moment to leave the browser
    await new Promise((r) => setTimeout(r, 250));
}
