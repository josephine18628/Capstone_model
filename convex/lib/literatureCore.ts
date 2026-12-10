/**
 * Verified literature search for Kowari.
 *
 * Sources searched: OpenAlex, Semantic Scholar and Crossref.
 * Every paper that is returned has a DOI that was looked up in Crossref and
 * matched the paper's title. Papers that cannot be confirmed are dropped, so a
 * student never receives a reference that does not exist.
 *
 * This file has no Convex imports, so it can be tested on its own. All network
 * calls go through an injectable `fetchImpl`.
 */

export type SourceName = "OpenAlex" | "Semantic Scholar" | "Crossref";

export interface Candidate {
    title: string;
    authors: string[];
    year?: number;
    venue?: string;
    doi?: string;
    citationCount?: number;
    abstract?: string;
    sources: SourceName[];
}

export interface VerifiedPaper extends Candidate {
    doi: string;
    /** Link a student can click to check the paper: https://doi.org/<doi> */
    url: string;
    verified: true;
    verifiedBy: "Crossref";
    /** Title as Crossref holds it */
    crossrefTitle: string;
    /** Ready-to-paste reference */
    reference: string;
}

export interface SourceReport {
    source: SourceName;
    ok: boolean;
    count: number;
    totalFound?: number;
    error?: string;
}

export interface LiteratureResult {
    query: string;
    papers: VerifiedPaper[];
    stats: {
        candidates: number;
        withDoi: number;
        verified: number;
        rejected: number;
        /** DOIs we could not check because Crossref did not answer. They are not returned. */
        unchecked: number;
    };
    sources: SourceReport[];
    coverage: Coverage;
}

export interface Coverage {
    /** Largest "total results" count reported by a search source for this query */
    totalFound: number;
    recentCount: number;
    level: "well-studied" | "moderate" | "sparse";
    note: string;
}

export type FetchImpl = (url: string, init?: any) => Promise<{
    ok: boolean;
    status: number;
    json: () => Promise<any>;
    text: () => Promise<string>;
    headers?: { get: (k: string) => string | null };
}>;

export interface SearchOptions {
    limit?: number;
    fetchImpl?: FetchImpl;
    /** Used in the "mailto" parameter so the APIs treat us as a polite client */
    contactEmail?: string;
    semanticScholarKey?: string;
    /** Pause helper, replaceable in tests */
    sleep?: (ms: number) => Promise<void>;
    now?: () => Date;
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function getFetch(opts: SearchOptions): FetchImpl {
    return opts.fetchImpl ?? ((url, init) => fetch(url, init) as any);
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/** Return a clean lower-case DOI, or undefined if the text is not a DOI. */
export function normalizeDoi(raw?: string | null): string | undefined {
    if (!raw) return undefined;
    let d = String(raw).trim();
    d = d.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
    d = d.replace(/^doi:\s*/i, "");
    d = d.trim().toLowerCase();
    // Drop trailing punctuation that often sticks to DOIs copied from text
    d = d.replace(/[.,;)\]]+$/, "");
    return /^10\.\d{4,9}\/\S+$/.test(d) ? d : undefined;
}

export function normalizeTitle(t: string): string {
    return t
        .toLowerCase()
        .replace(/<[^>]+>/g, " ")
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/** Word-overlap similarity between two titles, 0 to 1. */
export function titleSimilarity(a: string, b: string): number {
    const sa = new Set(normalizeTitle(a).split(" ").filter((w) => w.length > 2));
    const sb = new Set(normalizeTitle(b).split(" ").filter((w) => w.length > 2));
    if (sa.size === 0 || sb.size === 0) return 0;
    let inter = 0;
    sa.forEach((w) => {
        if (sb.has(w)) inter++;
    });
    return inter / Math.min(sa.size, sb.size);
}

function stripTags(s?: string): string | undefined {
    if (!s) return undefined;
    return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** OpenAlex sends abstracts as an inverted index: { word: [positions] } */
export function abstractFromInvertedIndex(idx?: Record<string, number[]> | null): string | undefined {
    if (!idx) return undefined;
    const words: string[] = [];
    for (const [word, positions] of Object.entries(idx)) {
        for (const p of positions) words[p] = word;
    }
    const text = words.filter(Boolean).join(" ").trim();
    return text || undefined;
}

// ---------------------------------------------------------------------------
// Search sources
// ---------------------------------------------------------------------------

export async function searchOpenAlex(
    query: string,
    limit: number,
    opts: SearchOptions = {},
): Promise<{ candidates: Candidate[]; totalFound: number }> {
    const mailto = opts.contactEmail ? `&mailto=${encodeURIComponent(opts.contactEmail)}` : "";
    const url =
        `https://api.openalex.org/works?search=${encodeURIComponent(query)}` +
        `&per-page=${limit}&filter=type:article|book-chapter|book|dissertation|review` +
        `&select=id,doi,title,publication_year,cited_by_count,authorships,primary_location,abstract_inverted_index` +
        mailto;
    const res = await getFetch(opts)(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`OpenAlex returned ${res.status}`);
    const data = await res.json();
    const results: any[] = data.results ?? [];
    const candidates: Candidate[] = results
        .filter((w) => w.title)
        .map((w) => ({
            title: stripTags(w.title) as string,
            authors: (w.authorships ?? []).map((a: any) => a.author?.display_name).filter(Boolean),
            year: w.publication_year ?? undefined,
            venue: w.primary_location?.source?.display_name ?? undefined,
            doi: normalizeDoi(w.doi),
            citationCount: w.cited_by_count ?? 0,
            abstract: abstractFromInvertedIndex(w.abstract_inverted_index),
            sources: ["OpenAlex"],
        }));
    return { candidates, totalFound: Number(data.meta?.count ?? candidates.length) };
}

export async function searchSemanticScholar(
    query: string,
    limit: number,
    opts: SearchOptions = {},
): Promise<{ candidates: Candidate[]; totalFound: number }> {
    const url =
        `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}` +
        `&limit=${limit}&fields=title,abstract,year,authors,venue,citationCount,externalIds`;
    const headers: Record<string, string> = { Accept: "application/json" };
    if (opts.semanticScholarKey) headers["x-api-key"] = opts.semanticScholarKey;
    const res = await getFetch(opts)(url, { headers });
    if (!res.ok) throw new Error(`Semantic Scholar returned ${res.status}`);
    const data = await res.json();
    const results: any[] = data.data ?? [];
    const candidates: Candidate[] = results
        .filter((p) => p.title)
        .map((p) => ({
            title: stripTags(p.title) as string,
            authors: (p.authors ?? []).map((a: any) => a.name).filter(Boolean),
            year: p.year ?? undefined,
            venue: p.venue || undefined,
            doi: normalizeDoi(p.externalIds?.DOI),
            citationCount: p.citationCount ?? 0,
            abstract: p.abstract ?? undefined,
            sources: ["Semantic Scholar"],
        }));
    return { candidates, totalFound: Number(data.total ?? candidates.length) };
}

export async function searchCrossref(
    query: string,
    limit: number,
    opts: SearchOptions = {},
): Promise<{ candidates: Candidate[]; totalFound: number }> {
    const mailto = opts.contactEmail ? `&mailto=${encodeURIComponent(opts.contactEmail)}` : "";
    const url =
        `https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(query)}` +
        `&rows=${limit}&select=DOI,title,author,issued,container-title,is-referenced-by-count,abstract,type${mailto}`;
    const res = await getFetch(opts)(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`Crossref returned ${res.status}`);
    const data = await res.json();
    const items: any[] = data.message?.items ?? [];
    const candidates: Candidate[] = items
        .filter((w) => w.title?.[0])
        .map((w) => ({
            title: stripTags(w.title[0]) as string,
            authors: (w.author ?? [])
                .map((a: any) => [a.given, a.family].filter(Boolean).join(" ") || a.name)
                .filter(Boolean),
            year: w.issued?.["date-parts"]?.[0]?.[0] ?? undefined,
            venue: w["container-title"]?.[0] ?? undefined,
            doi: normalizeDoi(w.DOI),
            citationCount: w["is-referenced-by-count"] ?? 0,
            abstract: stripTags(w.abstract),
            sources: ["Crossref"],
        }));
    return { candidates, totalFound: Number(data.message?.["total-results"] ?? candidates.length) };
}

// ---------------------------------------------------------------------------
// Merging and ranking
// ---------------------------------------------------------------------------

export function mergeCandidates(lists: Candidate[][]): Candidate[] {
    const byKey = new Map<string, Candidate>();
    const titleToKey = new Map<string, string>();

    for (const list of lists) {
        for (const c of list) {
            const nt = normalizeTitle(c.title);
            if (!nt) continue;
            const doiKey = c.doi ? `doi:${c.doi}` : undefined;
            // Match by DOI first, then by exact normalised title
            let key = doiKey && byKey.has(doiKey) ? doiKey : undefined;
            if (!key && titleToKey.has(nt)) key = titleToKey.get(nt);
            if (!key) {
                key = doiKey ?? `title:${nt}`;
                byKey.set(key, { ...c, sources: [...c.sources] });
                titleToKey.set(nt, key);
                continue;
            }
            const existing = byKey.get(key)!;
            existing.doi = existing.doi ?? c.doi;
            existing.year = existing.year ?? c.year;
            existing.venue = existing.venue ?? c.venue;
            existing.abstract = existing.abstract ?? c.abstract;
            if (existing.authors.length === 0) existing.authors = c.authors;
            existing.citationCount = Math.max(existing.citationCount ?? 0, c.citationCount ?? 0);
            for (const s of c.sources) if (!existing.sources.includes(s)) existing.sources.push(s);
            // If a DOI-less record just gained a DOI, re-key it
            if (existing.doi && key.startsWith("title:")) {
                byKey.delete(key);
                const newKey = `doi:${existing.doi}`;
                byKey.set(newKey, existing);
                titleToKey.set(nt, newKey);
            }
        }
    }
    return Array.from(byKey.values());
}

/** Papers found by more than one source rank first, then by citations. */
export function rankCandidates(cs: Candidate[]): Candidate[] {
    return [...cs].sort((a, b) => {
        if (b.sources.length !== a.sources.length) return b.sources.length - a.sources.length;
        return (b.citationCount ?? 0) - (a.citationCount ?? 0);
    });
}

// ---------------------------------------------------------------------------
// Verification against Crossref
// ---------------------------------------------------------------------------

export type VerifyOutcome =
    | { status: "verified"; crossrefTitle: string; year?: number; venue?: string; authors: string[] }
    | { status: "mismatch"; crossrefTitle: string }
    | { status: "not_found" }
    | { status: "unchecked"; reason: string };

/**
 * Look a DOI up in Crossref. The paper is accepted only if Crossref knows the
 * DOI AND the title Crossref holds matches the title we were given.
 */
export async function verifyDoi(
    doi: string,
    expectedTitle: string,
    opts: SearchOptions = {},
): Promise<VerifyOutcome> {
    const sleep = opts.sleep ?? defaultSleep;
    const mailto = opts.contactEmail ? `?mailto=${encodeURIComponent(opts.contactEmail)}` : "";
    const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}${mailto}`;
    let lastReason = "no response";

    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const res = await getFetch(opts)(url, { headers: { Accept: "application/json" } });
            if (res.status === 404) return { status: "not_found" };
            if (res.status === 429 || res.status >= 500) {
                lastReason = `Crossref returned ${res.status}`;
                await sleep(500 * (attempt + 1));
                continue;
            }
            if (!res.ok) return { status: "unchecked", reason: `Crossref returned ${res.status}` };

            const data = await res.json();
            const m = data.message;
            const crossrefTitle: string | undefined = stripTags(m?.title?.[0]);
            if (!crossrefTitle) return { status: "mismatch", crossrefTitle: "" };
            if (titleSimilarity(expectedTitle, crossrefTitle) < 0.6) {
                return { status: "mismatch", crossrefTitle };
            }
            return {
                status: "verified",
                crossrefTitle,
                year: m?.issued?.["date-parts"]?.[0]?.[0] ?? undefined,
                venue: m?.["container-title"]?.[0] ?? undefined,
                authors: (m?.author ?? [])
                    .map((a: any) => [a.given, a.family].filter(Boolean).join(" ") || a.name)
                    .filter(Boolean),
            };
        } catch (e: any) {
            lastReason = e?.message ?? "network error";
            await sleep(500 * (attempt + 1));
        }
    }
    return { status: "unchecked", reason: lastReason };
}

/** Run `fn` over items with at most `limit` running at once (Crossref allows 5). */
export async function mapWithConcurrency<T, R>(
    items: T[],
    limit: number,
    fn: (item: T) => Promise<R>,
): Promise<R[]> {
    const out: R[] = new Array(items.length);
    let next = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (true) {
            const i = next++;
            if (i >= items.length) return;
            out[i] = await fn(items[i]);
        }
    });
    await Promise.all(workers);
    return out;
}

// ---------------------------------------------------------------------------
// References
// ---------------------------------------------------------------------------

function apaAuthors(authors: string[]): string {
    const fmt = (full: string) => {
        const parts = full.trim().split(/\s+/);
        if (parts.length === 1) return parts[0];
        const family = parts[parts.length - 1];
        const initials = parts
            .slice(0, -1)
            .map((p) => p[0].toUpperCase() + ".")
            .join(" ");
        return `${family}, ${initials}`;
    };
    if (authors.length === 0) return "";
    const list = authors.slice(0, 20).map(fmt);
    if (list.length === 1) return list[0];
    return list.slice(0, -1).join(", ") + ", & " + list[list.length - 1];
}

export function formatReference(p: {
    authors: string[];
    year?: number;
    crossrefTitle: string;
    venue?: string;
    doi: string;
}): string {
    const a = apaAuthors(p.authors);
    const y = p.year ? `(${p.year})` : "(n.d.)";
    const venue = p.venue ? ` ${p.venue}.` : "";
    return `${a ? a + " " : ""}${y}. ${p.crossrefTitle.replace(/\.$/, "")}.${venue} https://doi.org/${p.doi}`;
}

// ---------------------------------------------------------------------------
// Coverage: is the topic already well studied?
// ---------------------------------------------------------------------------

export function assessCoverage(
    totalFound: number,
    papers: { year?: number }[],
    now: Date = new Date(),
): Coverage {
    const thisYear = now.getFullYear();
    const recentCount = papers.filter((p) => p.year && p.year >= thisYear - 4).length;
    let level: Coverage["level"];
    if (totalFound >= 1000) level = "well-studied";
    else if (totalFound >= 150) level = "moderate";
    else level = "sparse";
    const note =
        level === "well-studied"
            ? `The sources report about ${totalFound.toLocaleString("en-US")} works on this topic, so it is already well studied. New work needs a narrower angle.`
            : level === "moderate"
              ? `The sources report about ${totalFound.toLocaleString("en-US")} works. There is room for a focused contribution.`
              : `The sources report only about ${totalFound.toLocaleString("en-US")} works. The topic is lightly studied.`;
    return { totalFound, recentCount, level, note };
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

export async function searchVerifiedLiterature(
    query: string,
    opts: SearchOptions = {},
): Promise<LiteratureResult> {
    const limit = Math.min(Math.max(opts.limit ?? 8, 1), 25);
    const q = query.trim();
    if (!q) throw new Error("Search topic is empty");
    const perSource = Math.min(limit * 2, 40);

    const runs: { source: SourceName; run: () => Promise<{ candidates: Candidate[]; totalFound: number }> }[] = [
        { source: "OpenAlex", run: () => searchOpenAlex(q, perSource, opts) },
        { source: "Semantic Scholar", run: () => searchSemanticScholar(q, Math.min(perSource, 100), opts) },
        { source: "Crossref", run: () => searchCrossref(q, perSource, opts) },
    ];
    const settled = await Promise.allSettled(runs.map((r) => r.run()));

    const sources: SourceReport[] = [];
    const lists: Candidate[][] = [];
    let totalFound = 0;
    settled.forEach((s, i) => {
        const source = runs[i].source;
        if (s.status === "fulfilled") {
            lists.push(s.value.candidates);
            totalFound = Math.max(totalFound, s.value.totalFound);
            sources.push({ source, ok: true, count: s.value.candidates.length, totalFound: s.value.totalFound });
        } else {
            sources.push({ source, ok: false, count: 0, error: String(s.reason?.message ?? s.reason) });
        }
    });

    if (sources.every((s) => !s.ok)) {
        throw new Error(
            "Could not reach OpenAlex, Semantic Scholar or Crossref. " + sources.map((s) => `${s.source}: ${s.error}`).join("; "),
        );
    }

    const merged = rankCandidates(mergeCandidates(lists));
    const withDoi = merged.filter((c) => c.doi);

    // Check more than we need, because some will fail verification
    const toCheck = withDoi.slice(0, Math.min(limit * 2, 40));
    const outcomes = await mapWithConcurrency(toCheck, 4, (c) => verifyDoi(c.doi!, c.title, opts));

    const papers: VerifiedPaper[] = [];
    let rejected = 0;
    let unchecked = 0;
    toCheck.forEach((c, i) => {
        const o = outcomes[i];
        if (o.status === "verified") {
            const authors = c.authors.length ? c.authors : o.authors;
            const year = c.year ?? o.year;
            const venue = c.venue ?? o.venue;
            papers.push({
                ...c,
                authors,
                year,
                venue,
                doi: c.doi!,
                url: `https://doi.org/${c.doi}`,
                verified: true,
                verifiedBy: "Crossref",
                crossrefTitle: o.crossrefTitle,
                reference: formatReference({ authors, year, crossrefTitle: o.crossrefTitle, venue, doi: c.doi! }),
            });
        } else if (o.status === "unchecked") {
            unchecked++;
        } else {
            rejected++;
        }
    });

    const final = papers.slice(0, limit);
    return {
        query: q,
        papers: final,
        stats: {
            candidates: merged.length,
            withDoi: withDoi.length,
            verified: papers.length,
            rejected,
            unchecked,
        },
        sources,
        coverage: assessCoverage(totalFound, final, opts.now?.()),
    };
}
