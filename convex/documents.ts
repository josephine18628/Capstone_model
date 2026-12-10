import { mutation, query, internalMutation, internalAction, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { getCurrentUserId } from "./lib/currentUser";
import { openRouterChatStructured } from "./lib/openrouter";
import { searchTavilyForDocument } from "./lib/tavily";

// Define document types and configuration
const getDocumentsForCapstone = (capstoneType: string) => {
    const baseDocs = [
        { type: 'prd', defaultTitle: 'Product Requirements Document' },
        { type: 'thesis', defaultTitle: 'Academic Thesis' }
    ];

    const specificDocs: Record<string, { type: string, defaultTitle: string }[]> = {
        'Applied': [
            { type: 'technical_spec', defaultTitle: 'Technical Specifications' },
            { type: 'test_plan', defaultTitle: 'Testing & QA Plan' },
            { type: 'deployment_guide', defaultTitle: 'Deployment Guide' },
            { type: 'user_manual', defaultTitle: 'User Manual' }
        ],
        'Thesis': [
            { type: 'literature_review', defaultTitle: 'Literature Review' },
            { type: 'methodology', defaultTitle: 'Research Methodology' },
            { type: 'data_analysis_plan', defaultTitle: 'Data Analysis Plan' },
            { type: 'ethics_approval', defaultTitle: 'Ethics Approval Document' }
        ],
        'Entrepreneurship': [
            { type: 'business_plan', defaultTitle: 'Business Plan' },
            { type: 'market_research', defaultTitle: 'Market Research Report' },
            { type: 'financial_projections', defaultTitle: 'Financial Projections' },
            { type: 'pitch_deck', defaultTitle: 'Investor Pitch Deck' }
        ]
    };

    return [...baseDocs, ...(specificDocs[capstoneType] || [])];
};

// Start a document generation job
export const createJob = mutation({
    args: {
        projectId: v.id("projects"),
        capstoneType: v.string(), // 'Applied' | 'Thesis' | 'Entrepreneurship'
        ideaTitle: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const jobId = await ctx.db.insert("generation_jobs", {
            project_id: args.projectId,
            capstone_type: args.capstoneType,
            idea_title: args.ideaTitle,
            user_id: userId,
            status: "pending",
            created_at: new Date().toISOString(),
        });

        await ctx.scheduler.runAfter(0, internal.documents.generate, { jobId });

        return jobId;
    },
});

export const getJob = query({
    args: { jobId: v.id("generation_jobs") },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId) return null; // Or throw

        const job = await ctx.db.get(args.jobId);
        if (!job) return null;

        if (job.user_id !== userId) return null; // Access control

        return job;
    },
});

// Internal mutation to store generated document
export const storeDocument = internalMutation({
    args: {
        projectId: v.id("projects"),
        title: v.string(),
        docType: v.string(),
        content: v.any(), // JSON content
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        await ctx.db.insert("documents", {
            project_id: args.projectId,
            title: args.title,
            doc_type: args.docType,
            content: JSON.stringify(args.content),
            created_by: args.userId,
            created_at: new Date().toISOString(),
            updated_at: Date.now(),
        });
    },
});

// Internal mutation to update job status
export const updateJobStatus = internalMutation({
    args: {
        jobId: v.id("generation_jobs"),
        status: v.string(),
        error: v.optional(v.string())
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.jobId, {
            status: args.status,
            error: args.error,
            completed_at: args.status === 'completed' || args.status === 'failed' ? new Date().toISOString() : undefined
        });
    }
});

// Internal query to get job details (for action)
export const getJobInternal = internalQuery({
    args: { jobId: v.id("generation_jobs") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.jobId);
    }
});

// The Background Action
export const generate = internalAction({
    args: { jobId: v.id("generation_jobs") },
    handler: async (ctx, args) => {
        const job = await ctx.runQuery(internal.documents.getJobInternal, { jobId: args.jobId });
        if (!job) return;

        await ctx.runMutation(internal.documents.updateJobStatus, { jobId: args.jobId, status: "processing" });

        try {
            // Fetch project details
            const project = await ctx.runQuery(internal.projects.getProjectInternal, { projectId: job.project_id });

            let projectContext = job.idea_title;
            if (project) {
                projectContext = `Project: ${project.title}\nDescription: ${project.description || ''}\nOriginal Idea: ${job.idea_title}`;
            }

            // Web context
            let webContext = '';
            try {
                const docTypeForSearch = 'general';
                const tavilyResults = await searchTavilyForDocument(
                    `${project?.title || job.idea_title} ${job.capstone_type}`,
                    docTypeForSearch
                );
                if (tavilyResults.answer || tavilyResults.contextualInfo.length > 0) {
                    webContext = `\n\n**WEB CONTEXT**:\n${tavilyResults.answer || ''}\n` +
                        tavilyResults.contextualInfo.map(r => `- ${r.title}: ${r.content}`).join('\n');
                }
            } catch (err) {
                console.error("Tavily error", err);
            }

            const docsToGenerate = getDocumentsForCapstone(job.capstone_type);

            for (const docConfig of docsToGenerate) {
                // Generate document
                const prompt = `Create a ${docConfig.defaultTitle} for a ${job.capstone_type} project.`;
                // Simplified prompt for now, could be more detailed like in original code.

                const schema = {
                    type: "object",
                    properties: {
                        title: { type: "string" },
                        content: { type: "string" }, // Simplified schema for now
                        sections: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    heading: { type: "string" },
                                    content: { type: "string" }
                                }
                            }
                        }
                    },
                    required: ["title", "content"]
                };

                const aiResponse = await openRouterChatStructured({
                    messages: [
                        { role: "system", content: "You are an expert consultant." },
                        { role: "user", content: `${prompt}\nContext: ${projectContext}\n${webContext}` }
                    ],
                    schema: schema,
                    temperature: 0.3
                });

                const parsedContent = typeof aiResponse === 'string' ? JSON.parse(aiResponse) : aiResponse;

                await ctx.runMutation(internal.documents.storeDocument, {
                    projectId: job.project_id,
                    userId: job.user_id,
                    title: parsedContent.title || docConfig.defaultTitle,
                    docType: docConfig.type,
                    content: parsedContent
                });
            }

            await ctx.runMutation(internal.documents.updateJobStatus, { jobId: args.jobId, status: "completed" });

        } catch (error: any) {
            console.error("Job failed", error);
            await ctx.runMutation(internal.documents.updateJobStatus, {
                jobId: args.jobId,
                status: "failed",
                error: error.message
            });
        }
    },
});

// ... (existing imports)

// Public mutation to create a new document
export const createDocument = mutation({
    args: {
        projectId: v.id("projects"),
        title: v.string(),
        docType: v.string(),
        content: v.optional(v.any()),
    },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        // Check project access (omitted for brevity, but should be there)
        const project = await ctx.db.get(args.projectId);
        if (!project) throw new Error("Project not found");
        if (project.owner_id !== userId) {
            // Check membership
            const membership = await ctx.db
                .query("project_members")
                .withIndex("by_project_and_user", q => q.eq("project_id", args.projectId).eq("user_id", userId))
                .unique();
            if (!membership) throw new Error("Unauthorized");
        }

        const docId = await ctx.db.insert("documents", {
            project_id: args.projectId,
            title: args.title,
            doc_type: args.docType,
            content: JSON.stringify(args.content || {}),
            created_by: userId,
            created_at: new Date().toISOString(),
            updated_at: Date.now(),
        });

        return { document: await ctx.db.get(docId) };
    },
});

// Public mutation to update a document
export const updateDocument = mutation({
    args: {
        documentId: v.id("documents"),
        title: v.optional(v.string()),
        content: v.optional(v.any()),
    },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const doc = await ctx.db.get(args.documentId);
        if (!doc) throw new Error("Document not found");

        const projectId = doc.project_id;
        // Check access
        const project = await ctx.db.get(projectId);
        if (!project) throw new Error("Project not found"); // Should not happen

        let hasAccess = project.owner_id === userId;
        if (!hasAccess) {
            const membership = await ctx.db
                .query("project_members")
                .withIndex("by_project_and_user", q => q.eq("project_id", projectId).eq("user_id", userId))
                .unique();
            if (membership) {
                // Check permissions if needed, for now assume members can edit
                hasAccess = true;
            }
        }

        if (!hasAccess) throw new Error("Unauthorized");

        const updates: any = { updated_at: Date.now() };
        if (args.title !== undefined) updates.title = args.title;
        if (args.content !== undefined) updates.content = typeof args.content === "string" ? args.content : JSON.stringify(args.content);

        await ctx.db.patch(args.documentId, updates);
        return await ctx.db.get(args.documentId);
    },
});

// Public mutation to delete a document
export const deleteDocument = mutation({
    args: { documentId: v.id("documents") },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId) throw new Error("Unauthorized");

        const doc = await ctx.db.get(args.documentId);
        if (!doc) throw new Error("Document not found");

        // Check access (maybe only owner or creator?)
        // For now allow members
        const projectId = doc.project_id;
        const project = await ctx.db.get(projectId);
        // ... (access check similar to above)
        // Let's assume typical access check
        let hasAccess = project?.owner_id === userId || doc.created_by === userId;

        if (!hasAccess) {
            const membership = await ctx.db
                .query("project_members")
                .withIndex("by_project_and_user", q => q.eq("project_id", projectId).eq("user_id", userId))
                .unique();
            if (membership && membership.role !== 'viewer') { // Viewers can't delete
                hasAccess = true;
            }
        }

        if (!hasAccess) throw new Error("Unauthorized to delete");

        await ctx.db.delete(args.documentId);
    },
});


async function canAccessProject(ctx: any, userId: any, projectId: any) {
    const project = await ctx.db.get(projectId);
    if (!project) return false;
    if (project.owner_id === userId) return true;
    const membership = await ctx.db
        .query("project_members")
        .withIndex("by_project_and_user", (q: any) => q.eq("project_id", projectId).eq("user_id", userId))
        .unique();
    return !!membership;
}

export const getDocument = query({
    args: { id: v.id("documents") },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId) return null;
        const doc = await ctx.db.get(args.id);
        if (!doc || !(await canAccessProject(ctx, userId, doc.project_id))) return null;
        let content: any = doc.content;
        if (typeof content === "string") {
            try { content = JSON.parse(content); } catch { /* plain text or HTML */ }
        }
        return { ...doc, content };
    },
});

export const getProjectDocuments = query({
    args: { projectId: v.id("projects") },
    handler: async (ctx, args) => {
        const userId = await getCurrentUserId(ctx);
        if (!userId || !(await canAccessProject(ctx, userId, args.projectId))) return [];
        return await ctx.db
            .query("documents")
            .filter((q) => q.eq(q.field("project_id"), args.projectId))
            .collect();
    },
});
