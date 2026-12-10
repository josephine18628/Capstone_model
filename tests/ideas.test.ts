import test from "node:test";
import assert from "node:assert/strict";
import { generateIdeas, extractJson, validateIdeas } from "../convex/lib/ideasCore.ts";

function lit(level: "well-studied" | "moderate" | "sparse", n = 3): any {
    const papers = Array.from({ length: n }, (_, i) => ({
        title: `Paper ${i + 1}`, crossrefTitle: `Verified paper ${i + 1}`, authors: ["A. Author"], year: 2021,
        doi: `10.1000/p.${i + 1}`, url: `https://doi.org/10.1000/p.${i + 1}`, verified: true, reference: "ref", sources: ["openalex"],
    }));
    return { papers, coverage: { totalFound: level === "well-studied" ? 50000 : level === "moderate" ? 400 : 20, level, note: `${level} field` }, stats: {}, sources: [] };
}

const desc = "A student builds a tool that helps local users solve a real problem and tests it with a small group.";
const modelReply = (field: string, withGaps: boolean) => JSON.stringify({
    gaps: withGaps ? [{ gap: `Few studies of ${field} in West Africa`, evidence: "Papers cover other regions", paperNumbers: [1, 9] }] : [],
    ideas: [1, 2, 3].map((k) => ({
        title: `${field} idea ${k}`, description: desc, category: "Applied", complexity: "Beginner",
        gap: withGaps ? `Few studies of ${field} in West Africa` : "", paperNumbers: [1, 99],
    })),
});
const fakeModel = (field: string, withGaps: boolean) => async () => ({
    ok: true, status: 200, text: async () => "", json: async () => ({ choices: [{ message: { content: "```json\n" + modelReply(field, withGaps) + "\n```" } }] }),
}) as any;

test("CHECK 1: ideas appear for at least three different fields", async () => {
    for (const field of ["mobile money", "flood prediction", "renewable energy"]) {
        const r = await generateIdeas({ field }, lit("moderate"), { apiKey: "k", fetchImpl: fakeModel(field, false) });
        assert.ok(r.ideas.length >= 3, field);
        assert.ok(r.ideas.every((i) => i.title.includes(field)));
    }
});

test("CHECK 2: gaps are returned for a well-studied topic", async () => {
    const r = await generateIdeas({ field: "machine learning" }, lit("well-studied"), { apiKey: "k", fetchImpl: fakeModel("machine learning", true) });
    assert.equal(r.isWellStudied, true);
    assert.ok(r.gaps.length >= 1);
    assert.ok(r.ideas.every((i) => i.gap.length > 0));
});

test("well-studied field with no gaps from the model is rejected, not passed on", async () => {
    await assert.rejects(
        generateIdeas({ field: "machine learning" }, lit("well-studied"), { apiKey: "k", fetchImpl: fakeModel("machine learning", false) }),
        /gap/i,
    );
});

test("citations to papers that were not supplied are removed", async () => {
    const r = await generateIdeas({ field: "x field" }, lit("moderate", 3), { apiKey: "k", fetchImpl: fakeModel("x field", false) });
    for (const i of r.ideas) {
        assert.deepEqual(i.buildsOn.map((b) => b.number), [1]);
        assert.equal(i.buildsOn[0].doi, "10.1000/p.1");
    }
    assert.deepEqual(r.gaps, []);
});

test("no verified papers: Kowari refuses to suggest ideas", async () => {
    await assert.rejects(generateIdeas({ field: "obscure thing" }, lit("sparse", 0), { apiKey: "k", fetchImpl: fakeModel("obscure thing", false) }), /No verified papers/);
});

test("missing API key gives a clear error", async () => {
    await assert.rejects(generateIdeas({ field: "mobile money" }, lit("moderate"), {}), /OPENROUTER_API_KEY/);
});

test("a bad first reply is retried once", async () => {
    let n = 0;
    const f = async () => {
        n++;
        const content = n === 1 ? "sorry, here you go" : modelReply("retry field", false);
        return { ok: true, status: 200, text: async () => "", json: async () => ({ choices: [{ message: { content } }] }) } as any;
    };
    const r = await generateIdeas({ field: "retry field" }, lit("moderate"), { apiKey: "k", fetchImpl: f });
    assert.equal(n, 2);
    assert.equal(r.ideas.length, 3);
});

test("extractJson handles fences, chatter and braces inside strings", () => {
    assert.deepEqual(extractJson('Sure!\n```json\n{"a":"x } y","b":[1]}\n```'), { a: "x } y", b: [1] });
    assert.throws(() => extractJson("no json here"));
    assert.throws(() => extractJson('{"a": 1'));
});

test("duplicate and thin ideas are dropped", () => {
    const raw = { gaps: [], ideas: [
        { title: "Same title", description: desc }, { title: "same title", description: desc },
        { title: "Short", description: "too short" }, { title: "Different title", description: desc },
    ] };
    assert.equal(validateIdeas(raw, lit("moderate"), { field: "f" }, 5).ideas.length, 2);
});
