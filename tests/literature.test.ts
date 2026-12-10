import test from "node:test";
import assert from "node:assert/strict";
import {
    normalizeDoi, titleSimilarity, abstractFromInvertedIndex, mergeCandidates,
    verifyDoi, searchVerifiedLiterature, assessCoverage, formatReference,
} from "../convex/lib/literatureCore.ts";

const noSleep = async () => {};

// A fake network. Real papers have a DOI Crossref knows; the "ghost" paper does not.
function fakeFetch(opts: { openalexFails?: boolean; crossrefDown?: boolean } = {}) {
    const calls: string[] = [];
    const impl = async (url: string) => {
        calls.push(url);
        const json = (body: any, status = 200) => ({
            ok: status >= 200 && status < 300, status, json: async () => body, text: async () => JSON.stringify(body),
        });
        if (url.startsWith("https://api.openalex.org/works")) {
            if (opts.openalexFails) return json({}, 500);
            return json({
                meta: { count: 52000 },
                results: [
                    { title: "Deep learning for crop disease detection", doi: "https://doi.org/10.1000/real.1", publication_year: 2022, cited_by_count: 40,
                      authorships: [{ author: { display_name: "Ama Mensah" } }, { author: { display_name: "Kofi Boateng" } }],
                      primary_location: { source: { display_name: "Journal of Agri AI" } }, abstract_inverted_index: { Crops: [0], suffer: [1], disease: [2] } },
                    { title: "A paper that was never published", doi: "https://doi.org/10.1000/ghost.9", publication_year: 2023, cited_by_count: 5, authorships: [] },
                    { title: "Wrong DOI attached to this title", doi: "https://doi.org/10.1000/real.2", publication_year: 2021, cited_by_count: 3, authorships: [] },
                    { title: "Preprint with no DOI", doi: null, publication_year: 2024, cited_by_count: 0, authorships: [] },
                ],
            });
        }
        if (url.startsWith("https://api.semanticscholar.org")) {
            return json({ total: 9000, data: [
                { title: "Deep Learning for Crop Disease Detection", year: 2022, venue: "J. Agri AI", citationCount: 41, externalIds: { DOI: "10.1000/REAL.1" }, authors: [{ name: "Ama Mensah" }] },
                { title: "Smallholder farming and mobile sensing", year: 2020, citationCount: 12, externalIds: { DOI: "10.1000/real.3" }, authors: [{ name: "Esi Owusu" }] },
            ] });
        }
        if (url.startsWith("https://api.crossref.org/works?")) {
            return json({ message: { "total-results": 120000, items: [
                { DOI: "10.1000/real.3", title: ["Smallholder farming and mobile sensing"], issued: { "date-parts": [[2020]] }, "container-title": ["Sensors Today"], author: [{ given: "Esi", family: "Owusu" }] },
            ] } });
        }
        const m = url.match(/^https:\/\/api\.crossref\.org\/works\/([^?]+)/);
        if (m) {
            if (opts.crossrefDown) return json({}, 503);
            const doi = decodeURIComponent(m[1]);
            const known: Record<string, string> = {
                "10.1000/real.1": "Deep learning for crop disease detection",
                "10.1000/real.2": "Completely different unrelated topic about marine biology",
                "10.1000/real.3": "Smallholder farming and mobile sensing",
            };
            if (!known[doi]) return json({ status: "failed" }, 404);
            return json({ message: { title: [known[doi]], issued: { "date-parts": [[2022]] }, "container-title": ["Journal"], author: [{ given: "Ama", family: "Mensah" }] } });
        }
        return json({}, 404);
    };
    return { impl: impl as any, calls };
}

test("normalizeDoi cleans prefixes and rejects junk", () => {
    assert.equal(normalizeDoi("https://doi.org/10.1000/ABC.1"), "10.1000/abc.1");
    assert.equal(normalizeDoi("doi:10.1000/abc.1."), "10.1000/abc.1");
    assert.equal(normalizeDoi("not a doi"), undefined);
    assert.equal(normalizeDoi(null), undefined);
});

test("inverted index abstract is rebuilt in order", () => {
    assert.equal(abstractFromInvertedIndex({ b: [1], a: [0], c: [2] }), "a b c");
});

test("title similarity separates a match from a mismatch", () => {
    assert.ok(titleSimilarity("Deep learning for crop disease detection", "Deep Learning for Crop Disease Detection") > 0.95);
    assert.ok(titleSimilarity("Wrong DOI attached to this title", "Completely different unrelated topic about marine biology") < 0.3);
});

test("merge joins the same paper from two sources by DOI", () => {
    const merged = mergeCandidates([
        [{ title: "X study", doi: "10.1/x", authors: [], sources: ["OpenAlex"], citationCount: 3 }],
        [{ title: "X Study", doi: "10.1/x", authors: ["A B"], sources: ["Semantic Scholar"], citationCount: 9 }],
    ]);
    assert.equal(merged.length, 1);
    assert.deepEqual(merged[0].sources, ["OpenAlex", "Semantic Scholar"]);
    assert.equal(merged[0].citationCount, 9);
});

test("a real DOI is verified; unknown or mismatched DOIs are not", async () => {
    const { impl } = fakeFetch();
    const o = { fetchImpl: impl, sleep: noSleep };
    assert.equal((await verifyDoi("10.1000/real.1", "Deep learning for crop disease detection", o)).status, "verified");
    assert.equal((await verifyDoi("10.1000/ghost.9", "A paper that was never published", o)).status, "not_found");
    assert.equal((await verifyDoi("10.1000/real.2", "Wrong DOI attached to this title", o)).status, "mismatch");
});

test("CHECK 3: every reference returned resolves to a real publication", async () => {
    const { impl, calls } = fakeFetch();
    const r = await searchVerifiedLiterature("crop disease detection", { fetchImpl: impl, sleep: noSleep, limit: 8 });
    const dois = r.papers.map((p) => p.doi).sort();
    assert.deepEqual(dois, ["10.1000/real.1", "10.1000/real.3"]);
    for (const p of r.papers) {
        assert.equal(p.verified, true);
        assert.equal(p.url, `https://doi.org/${p.doi}`);
        assert.ok(p.reference.includes(`https://doi.org/${p.doi}`));
    }
    // ghost, wrong-DOI and no-DOI papers never reach the student
    assert.equal(r.stats.rejected, 2);
    assert.equal(r.stats.withDoi, 4);
    assert.ok(!r.papers.some((p) => /never published|Wrong DOI|no DOI/.test(p.title)));
    // all three sources were queried and every kept paper was looked up in Crossref
    assert.ok(calls.some((u) => u.includes("api.openalex.org")));
    assert.ok(calls.some((u) => u.includes("api.semanticscholar.org")));
    assert.ok(calls.some((u) => u.startsWith("https://api.crossref.org/works?")));
    assert.ok(calls.filter((u) => /api\.crossref\.org\/works\/10\./.test(u)).length >= 4);
    // paper found by two sources keeps both
    assert.deepEqual(r.papers.find((p) => p.doi === "10.1000/real.1")!.sources.sort(), ["OpenAlex", "Semantic Scholar"]);
});

test("if Crossref cannot answer, nothing unverified is returned", async () => {
    const { impl } = fakeFetch({ crossrefDown: true });
    const r = await searchVerifiedLiterature("crop disease detection", { fetchImpl: impl, sleep: noSleep });
    assert.equal(r.papers.length, 0);
    assert.ok(r.stats.unchecked > 0);
});

test("one source failing does not stop the search", async () => {
    const { impl } = fakeFetch({ openalexFails: true });
    const r = await searchVerifiedLiterature("crop disease detection", { fetchImpl: impl, sleep: noSleep });
    assert.ok(r.papers.length >= 1);
    assert.equal(r.sources.find((s) => s.source === "OpenAlex")!.ok, false);
});

test("all sources failing raises a clear error", async () => {
    const failing: any = async () => ({ ok: false, status: 500, json: async () => ({}), text: async () => "" });
    await assert.rejects(searchVerifiedLiterature("x", { fetchImpl: failing, sleep: noSleep }), /Could not reach/);
});

test("coverage labels a crowded topic as well studied", () => {
    assert.equal(assessCoverage(52000, [{ year: 2024 }], new Date("2026-12-10")).level, "well-studied");
    assert.equal(assessCoverage(300, []).level, "moderate");
    assert.equal(assessCoverage(20, []).level, "sparse");
});

test("reference format", () => {
    const s = formatReference({ authors: ["Ama Mensah", "Kofi Boateng"], year: 2022, crossrefTitle: "Deep learning.", venue: "J. Agri AI", doi: "10.1/x" });
    assert.equal(s, "Mensah, A., & Boateng, K. (2022). Deep learning. J. Agri AI. https://doi.org/10.1/x");
});
