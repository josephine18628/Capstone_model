/** Settings read from the Convex environment (set them in the Convex dashboard). */
export function literatureOptions(limit?: number) {
    return {
        limit,
        // Crossref and OpenAlex give faster, more reliable service to clients that identify themselves
        contactEmail: process.env.CONTACT_EMAIL || "kowari-research@ashesi.edu.gh",
        semanticScholarKey: process.env.SEMANTIC_API_KEY || undefined,
    };
}

export function modelOptions() {
    return {
        apiKey: process.env.OPENROUTER_API_KEY,
        model: process.env.OPENROUTER_MODEL || undefined,
    };
}
