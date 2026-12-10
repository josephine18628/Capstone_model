/**
 * Convex entry points for Kowari's literature support.
 *
 *  - search: verified literature for a topic (OpenAlex + Semantic Scholar + Crossref,
 *    every returned paper confirmed in Crossref).
 *  - verifyReference: check one DOI that a student already has.
 */
import { action } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { v } from "convex/values";
import { searchVerifiedLiterature, verifyDoi, normalizeDoi } from "./lib/literatureCore";
import { literatureOptions } from "./lib/options";


export const search = action({
    args: { topic: v.string(), limit: v.optional(v.number()) },
    handler: async (ctx, args) => {
        const me: any = await ctx.runQuery(api.users.viewer, {});
        if (!me) throw new Error("Please sign in to search the literature");
        const result = await searchVerifiedLiterature(args.topic, literatureOptions(args.limit));
        await ctx.runMutation(internal.usage.logPartForUser, {
            userId: me._id,
            part: "literature",
            detail: `${result.papers.length} verified for "${args.topic.slice(0, 80)}"`,
        });
        return result;
    },
});

export const verifyReference = action({
    args: { doi: v.string(), title: v.string() },
    handler: async (ctx, args) => {
        const me: any = await ctx.runQuery(api.users.viewer, {});
        if (!me) throw new Error("Please sign in");
        const doi = normalizeDoi(args.doi);
        if (!doi) return { verified: false, reason: "That is not a valid DOI" };
        const o = await verifyDoi(doi, args.title, literatureOptions());
        await ctx.runMutation(internal.usage.logPartForUser, { userId: me._id, part: "literature", detail: `checked DOI ${doi}` });
        if (o.status === "verified") return { verified: true, doi, url: `https://doi.org/${doi}`, crossrefTitle: o.crossrefTitle };
        if (o.status === "mismatch") return { verified: false, reason: `The DOI exists but belongs to a different title: “${o.crossrefTitle}”` };
        if (o.status === "not_found") return { verified: false, reason: "Crossref has no record of this DOI" };
        return { verified: false, reason: `Could not check right now (${o.reason}). Try again.` };
    },
});
