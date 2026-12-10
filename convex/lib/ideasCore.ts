/**
 * Idea support and gap finding for Kowari (pure logic, no Convex imports).
 *
 * Flow:
 *  1. The student gives a field of interest (any field).
 *  2. Real papers on that field are found and verified (literatureCore.ts).
 *  3. The language model is shown ONLY those papers and asked for project ideas.
 *     Each idea must say which numbered papers it builds on.
 *  4. If the field is already well studied, the model must also name research
 *     gaps, and every idea must address one of them.
 *  5. The answer is checked in code. Citations to papers that were not supplied
 *     are removed, and an answer without gaps for a well-studied field is rejected.
 */
import type { LiteratureResult, VerifiedPaper, FetchImpl } from "./literatureCore";

export interface IdeaRequest {
    field: string;
    category?: string; // Entrepreneurship | Thesis | Applied
    major?: string;
    customInput?: string;
    count?: number;
}

export interface Gap {
    gap: string;
    evidence: string;
    paperNumbers: number[];
}

export interface GeneratedIdea {
    title: string;
    description: string;
    category: string;
    complexity: "Beginner" | "Intermediate" | "Advanced";
    gap: string;
    buildsOn: { number: number; title: string; doi: string; url: string }[];
}

export interface IdeaResult {
    field: string;
    coverage: LiteratureResult["coverage"];
    isWellStudied: boolean;
    gaps: Gap[];
    ideas: GeneratedIdea[];
    papers: VerifiedPaper[];
    model: string;
}

export const CATEGORIES = ["Entrepreneurship", "Thesis", "Applied"];

function clip(s: string | undefined, n: number) {
    if (!s) return "";
    return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

export function buildPrompt(req: IdeaRequest, lit: LiteratureResult, count: number): { system: string; user: string } {
    const wellStudied = lit.coverage.level === "well-studied";
    const paperLines = lit.papers
        .map(
            (p, i) =>
                `[${i + 1}] ${p.crossrefTitle} (${p.year ?? "n.d."}) ${p.authors.slice(0, 3).join(", ")}` +
                (p.abstract ? `\n    Abstract: ${clip(p.abstract, 500)}` : ""),
        )
        .join("\n");

    const system = [
        "You help undergraduate students choose a capstone project.",
        "You are given a field of interest and a numbered list of REAL, verified papers on it.",
        "Use only those papers as evidence. Never invent a paper, author, statistic or citation.",
        "Refer to papers only by their number in the list.",
        "Reply with one JSON object and nothing else. No markdown fences.",
    ].join(" ");

    const user = [
        `Field of interest: ${req.field}`,
        req.major ? `Student's major: ${req.major}` : "",
        req.category ? `Project type wanted: ${req.category}` : `Project type: any of ${CATEGORIES.join(", ")}`,
        req.customInput ? `Extra requirements from the student: ${req.customInput}` : "",
        "",
        `Coverage check: ${lit.coverage.note}`,
        wellStudied
            ? "This field is ALREADY WELL STUDIED. First list research gaps that the papers leave open. Every idea must address one of those gaps."
            : "Say which gaps the papers leave open, then suggest ideas.",
        "",
        "Verified papers:",
        paperLines || "(none found)",
        "",
        `Return JSON of this shape with exactly ${count} ideas:`,
        `{"gaps":[{"gap":"...","evidence":"one sentence on what the papers do not cover","paperNumbers":[1,2]}],`,
        ` "ideas":[{"title":"...","description":"3 to 4 sentences: the problem, what the student builds or studies, and who benefits","category":"Entrepreneurship|Thesis|Applied","complexity":"Beginner|Intermediate|Advanced","gap":"the gap this idea addresses","paperNumbers":[1]}]}`,
        "Each idea must be different from the others and doable by one undergraduate in one academic year.",
    ]
        .filter((l) => l !== "")
        .join("\n");

    return { system, user };
}

/** Pull the first JSON object out of a model reply, tolerating code fences and chatter. */
export function extractJson(text: string): any {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const body = fenced ? fenced[1] : text;
    const start = body.indexOf("{");
    if (start < 0) throw new Error("The model did not return JSON");
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let i = start; i < body.length; i++) {
        const ch = body[i];
        if (inStr) {
            if (esc) esc = false;
            else if (ch === "\\") esc = true;
            else if (ch === '"') inStr = false;
            continue;
        }
        if (ch === '"') inStr = true;
        else if (ch === "{") depth++;
        else if (ch === "}") {
            depth--;
            if (depth === 0) return JSON.parse(body.slice(start, i + 1));
        }
    }
    throw new Error("The model returned incomplete JSON");
}

function cleanNumbers(nums: any, max: number): number[] {
    if (!Array.isArray(nums)) return [];
    const out: number[] = [];
    for (const n of nums) {
        const k = Number(n);
        if (Number.isInteger(k) && k >= 1 && k <= max && !out.includes(k)) out.push(k);
    }
    return out;
}

export function validateIdeas(raw: any, lit: LiteratureResult, req: IdeaRequest, count: number): { ideas: GeneratedIdea[]; gaps: Gap[] } {
    const max = lit.papers.length;
    const gaps: Gap[] = (Array.isArray(raw?.gaps) ? raw.gaps : [])
        .filter((g: any) => g && typeof g.gap === "string" && g.gap.trim().length > 10)
        .map((g: any) => ({
            gap: g.gap.trim(),
            evidence: String(g.evidence ?? "").trim(),
            paperNumbers: cleanNumbers(g.paperNumbers, max),
        }));

    const seen = new Set<string>();
    const ideas: GeneratedIdea[] = [];
    for (const i of Array.isArray(raw?.ideas) ? raw.ideas : []) {
        if (!i || typeof i.title !== "string" || typeof i.description !== "string") continue;
        const title = i.title.trim();
        const key = title.toLowerCase();
        if (title.length < 5 || i.description.trim().length < 40 || seen.has(key)) continue;
        seen.add(key);
        const category = CATEGORIES.includes(i.category) ? i.category : req.category && CATEGORIES.includes(req.category) ? req.category : "Applied";
        const complexity = ["Beginner", "Intermediate", "Advanced"].includes(i.complexity) ? i.complexity : "Intermediate";
        const buildsOn = cleanNumbers(i.paperNumbers, max).map((n) => {
            const p = lit.papers[n - 1];
            return { number: n, title: p.crossrefTitle, doi: p.doi, url: p.url };
        });
        ideas.push({
            title,
            description: i.description.trim(),
            category,
            complexity: complexity as GeneratedIdea["complexity"],
            gap: typeof i.gap === "string" ? i.gap.trim() : "",
            buildsOn,
        });
    }

    if (ideas.length === 0) throw new Error("The model returned no usable ideas");
    if (lit.coverage.level === "well-studied") {
        if (gaps.length === 0) throw new Error("This field is well studied, but the model named no research gaps");
        if (ideas.some((i) => !i.gap)) throw new Error("A well-studied field needs every idea to name the gap it addresses");
    }
    return { ideas: ideas.slice(0, count), gaps };
}

export interface ModelOptions {
    apiKey?: string;
    model?: string;
    fetchImpl?: FetchImpl;
    sleep?: (ms: number) => Promise<void>;
}

export const DEFAULT_MODEL = "deepseek/deepseek-chat-v3-0324:free";

export async function callModel(system: string, user: string, opts: ModelOptions): Promise<{ text: string; model: string }> {
    if (!opts.apiKey) throw new Error("OPENROUTER_API_KEY is not set in the Convex environment");
    const model = opts.model || DEFAULT_MODEL;
    const f: FetchImpl = opts.fetchImpl ?? ((url, init) => fetch(url, init) as any);
    const res = await f("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${opts.apiKey}` },
        body: JSON.stringify({
            model,
            temperature: 0.4,
            max_tokens: 3500,
            messages: [
                { role: "system", content: system },
                { role: "user", content: user },
            ],
        }),
    });
    if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`OpenRouter returned ${res.status}${body ? ": " + body.slice(0, 200) : ""}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text || typeof text !== "string") throw new Error("OpenRouter returned an empty answer");
    return { text, model };
}

/** Full pipeline. `lit` is the verified literature for the field. */
export async function generateIdeas(req: IdeaRequest, lit: LiteratureResult, opts: ModelOptions): Promise<IdeaResult> {
    const field = req.field.trim();
    if (field.length < 3) throw new Error("Please give a field of interest, for example “renewable energy in Ghana”");
    if (lit.papers.length === 0) {
        throw new Error(
            "No verified papers were found for this field, so Kowari will not suggest ideas it cannot back with real sources. Try a broader or differently worded field.",
        );
    }
    const count = Math.min(Math.max(req.count ?? 5, 1), 10);
    const { system, user } = buildPrompt({ ...req, field }, lit, count);

    let lastError: Error | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const { text, model } = await callModel(
                system,
                attempt === 0 ? user : user + "\n\nYour last reply was not valid. Reply with the JSON object only, following the rules exactly.",
                opts,
            );
            const raw = extractJson(text);
            const { ideas, gaps } = validateIdeas(raw, lit, req, count);
            return {
                field,
                coverage: lit.coverage,
                isWellStudied: lit.coverage.level === "well-studied",
                gaps,
                ideas,
                papers: lit.papers,
                model,
            };
        } catch (e: any) {
            lastError = e;
            if (/OPENROUTER_API_KEY|returned 401|returned 402|returned 403/.test(String(e?.message))) break;
        }
    }
    throw lastError ?? new Error("Idea generation failed");
}

export interface FeasibilityResult {
    feasibility: string;
    risks: string;
    suggestions: string;
    model: string;
}

/** Honest feasibility check of a student's own idea (one academic year, one undergraduate). */
export async function assessFeasibility(idea: string, opts: ModelOptions): Promise<FeasibilityResult> {
    const text = idea.trim();
    if (text.length < 20) throw new Error("Please describe the idea in at least a sentence or two");
    const system =
        "You review undergraduate capstone ideas. Be specific and honest. Do not invent statistics or citations. " +
        "Reply with one JSON object only: {\"feasibility\":\"2-3 sentences\",\"risks\":\"2-3 sentences\",\"suggestions\":\"2-3 sentences\"}";
    const user = `Idea: ${text}\n\nJudge whether one undergraduate can do this in one academic year.`;
    let lastError: Error | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const { text: reply, model } = await callModel(system, user, opts);
            const raw = extractJson(reply);
            const f = String(raw.feasibility ?? "").trim();
            const r = String(raw.risks ?? "").trim();
            const g = String(raw.suggestions ?? "").trim();
            if (!f || !r || !g) throw new Error("The model's answer was incomplete");
            return { feasibility: f, risks: r, suggestions: g, model };
        } catch (e: any) {
            lastError = e;
            if (/OPENROUTER_API_KEY|returned 40[123]/.test(String(e?.message))) break;
        }
    }
    throw lastError ?? new Error("Feasibility check failed");
}
