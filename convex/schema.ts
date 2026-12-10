import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // ============================================================================
    // USER PROFILES
    // Better Auth keeps its own users, sessions and accounts inside the Convex
    // Better Auth component. This table holds Kowari's profile for each person and
    // is created by users.ensureProfile right after sign-in (matched on e-mail).
    // ============================================================================

    users: defineTable({
        name: v.string(),
        email: v.string(),
        image: v.optional(v.string()),
        emailVerified: v.optional(v.boolean()),
        auth_id: v.optional(v.string()), // Better Auth user id (identity.subject)

        // App Profile Fields
        major: v.optional(v.union(v.string(), v.null())),
        academic_year: v.optional(v.union(v.string(), v.null())),
        university: v.optional(v.union(v.string(), v.null())),
        additional_info: v.optional(v.union(v.string(), v.null())),

        created_at: v.optional(v.string()),
        updated_at: v.optional(v.string()),
        createdAt: v.optional(v.number()),
        updatedAt: v.optional(v.number()),
    }).index("by_email", ["email"]),

    // ============================================================================
    // APPLICATION TABLES
    // ============================================================================

    projects: defineTable({
        title: v.string(),
        description: v.optional(v.union(v.string(), v.null())),
        slug: v.string(),
        owner_id: v.id("users"),
        idea_id: v.optional(v.union(v.id("ideas"), v.null())),
        name: v.optional(v.string()),
        capstone_type: v.optional(v.string()),
        created_by: v.optional(v.id("users")),
        created_at: v.optional(v.string()),
        updated_at: v.optional(v.string()),
    }).index("by_slug", ["slug"])
        .index("by_owner", ["owner_id"])
        .index("by_idea", ["idea_id"]),

    project_members: defineTable({
        project_id: v.id("projects"),
        user_id: v.id("users"),
        role: v.string(),
        status: v.string(),
        can_edit: v.optional(v.boolean()),
        can_invite: v.optional(v.boolean()),
        invited_by: v.optional(v.id("users")),
        created_at: v.optional(v.string()),
        updated_at: v.optional(v.string()),
    }).index("by_project", ["project_id"])
        .index("by_user", ["user_id"])
        .index("by_project_and_user", ["project_id", "user_id"])
        .index("by_project_and_status", ["project_id", "status"]),

    project_invitations: defineTable({
        project_id: v.id("projects"),
        email: v.string(),
        token: v.string(),
        created_at: v.optional(v.string()),
        expires_at: v.optional(v.number()),
    }).index("by_project", ["project_id"])
        .index("by_email", ["email"])
        .index("by_token", ["token"]),

    tasks: defineTable({
        project_id: v.id("projects"),
        title: v.string(),
        description: v.optional(v.union(v.string(), v.null())),
        status: v.string(),
        priority: v.optional(v.string()),
        due_date: v.optional(v.union(v.string(), v.null())),
        assigned_to: v.optional(v.union(v.id("users"), v.null())),
        created_by: v.optional(v.id("users")),
        created_at: v.optional(v.string()),
        updated_at: v.optional(v.number()),
    }).index("by_project", ["project_id"])
        .index("by_assigned_to", ["assigned_to"])
        .index("by_status", ["status"]),

    documents: defineTable({
        project_id: v.id("projects"),
        title: v.string(),
        doc_type: v.string(),
        content: v.optional(v.union(v.string(), v.null())),
        created_by: v.optional(v.id("users")),
        created_at: v.optional(v.string()),
        updated_at: v.optional(v.number()),
    }).index("by_project", ["project_id"])
        .index("by_project_and_type", ["project_id", "doc_type"]),

    ideas: defineTable({
        title: v.string(),
        category: v.optional(v.union(v.string(), v.null())),
        major: v.optional(v.union(v.string(), v.null())),
        complexity: v.optional(v.union(v.string(), v.null())),
        description: v.optional(v.union(v.string(), v.null())),
        validationscore: v.optional(v.union(v.number(), v.null())),
        tavily: v.optional(v.any()),
        // Added for Kowari idea support: the field the student asked about,
        // the gap the idea addresses and the verified papers it builds on.
        field: v.optional(v.union(v.string(), v.null())),
        gap: v.optional(v.union(v.string(), v.null())),
        sources: v.optional(v.any()),
        created_at: v.optional(v.string()),
        updated_at: v.optional(v.string()),
    }).index("by_title", ["title"])
        .index("by_category", ["category"])
        .index("by_major", ["major"]),

    idea_sources: defineTable({
        idea_id: v.id("ideas"),
        source_type: v.string(),
        data: v.any(),
        created_at: v.optional(v.string()),
    }).index("by_idea", ["idea_id"])
        .index("by_source_type", ["source_type"]),

    capstones: defineTable({
        title: v.string(),
        year: v.optional(v.union(v.string(), v.number(), v.null())),
        description: v.optional(v.union(v.string(), v.null())),
        tags: v.optional(v.array(v.string())),
        created_at: v.optional(v.string()),
        updated_at: v.optional(v.string()),
    }).index("by_title", ["title"])
        .index("by_year", ["year"]),

    generated_ideas: defineTable({
        user_id: v.id("users"),
        title: v.string(),
        created_at: v.optional(v.string()),
    }).index("by_user", ["user_id"])
        .index("by_user_and_title", ["user_id", "title"]),

    user_saved_ideas: defineTable({
        user_id: v.id("users"),
        idea_id: v.union(v.id("ideas"), v.null()),
        idea_data: v.any(),
        created_at: v.optional(v.string()),
        updated_at: v.optional(v.number()),
    }).index("by_user", ["user_id"])
        .index("by_idea", ["idea_id"])
        .index("by_user_and_idea", ["user_id", "idea_id"]),

    user_ideas: defineTable({
        user_id: v.optional(v.id("users")),
        idea_id: v.id("ideas"),
        created_at: v.optional(v.string()),
    }).index("by_user", ["user_id"])
        .index("by_user_and_idea", ["user_id", "idea_id"])
        .index("by_idea", ["idea_id"]),

    research_sessions: defineTable({
        project_id: v.id("projects"),
        query: v.string(),
        session_name: v.optional(v.string()),
        sources_used: v.optional(v.any()),
        status: v.string(),
        created_by: v.id("users"),
        created_at: v.optional(v.string()),
    }).index("by_project", ["project_id"])
        .index("by_status", ["status"])
        .index("by_created_by", ["created_by"]),

    research_items: defineTable({
        research_session_id: v.id("research_sessions"),
        title: v.string(),
        authors: v.optional(v.union(v.array(v.string()), v.string())),
        source: v.optional(v.union(v.string(), v.null())),
        source_url: v.optional(v.union(v.string(), v.null())),
        abstract: v.optional(v.union(v.string(), v.null())),
        full_text: v.optional(v.union(v.string(), v.null())),
        summary: v.optional(v.union(v.string(), v.null())),
        publication_date: v.optional(v.union(v.string(), v.null())),
        citation_count: v.optional(v.union(v.number(), v.null())),
        relevance_score: v.optional(v.union(v.number(), v.null())),
        session_id: v.optional(v.id("research_sessions")),
        url: v.optional(v.string()),
        content: v.optional(v.string()),
        source_type: v.optional(v.string()),
        notes: v.optional(v.string()),
        // Verified literature fields (filled by convex/literature.ts)
        doi: v.optional(v.string()),
        year: v.optional(v.number()),
        venue: v.optional(v.string()),
        reference: v.optional(v.string()),
        verified: v.optional(v.boolean()),
        verified_by: v.optional(v.string()),
        found_in: v.optional(v.array(v.string())),
        created_at: v.optional(v.string()),
    }).index("by_session", ["research_session_id"]),

    member_permissions: defineTable({
        project_id: v.id("projects"),
        user_id: v.id("users"),
        permission: v.string(),
        granted_by: v.id("users"),
        created_at: v.optional(v.string()),
    }).index("by_project", ["project_id"])
        .index("by_user", ["user_id"])
        .index("by_project_and_user", ["project_id", "user_id"]),

    role_permissions: defineTable({
        role: v.string(),
        permission: v.string(),
        created_at: v.optional(v.string()),
    }).index("by_role", ["role"]),

    // ============================================================================
    // USAGE RECORDS (used to measure time on Kowari and which parts were used)
    // ============================================================================

    usage_sessions: defineTable({
        user_id: v.id("users"),
        started_at: v.number(),       // ms since epoch, set by the server
        last_active_at: v.number(),   // ms since epoch, moved forward by heartbeats and events
        ended_at: v.optional(v.number()),
        ended_by: v.optional(v.string()), // "user" | "timeout"
        parts_used: v.array(v.string()),  // e.g. ["ideas", "literature"]
        event_count: v.number(),
    }).index("by_user", ["user_id"])
        .index("by_user_and_started", ["user_id", "started_at"]),

    usage_events: defineTable({
        session_id: v.id("usage_sessions"),
        user_id: v.id("users"),
        part: v.string(),            // "ideas" | "literature" | "gaps" | "research" | ...
        detail: v.optional(v.string()),
        at: v.number(),              // ms since epoch, set by the server
    }).index("by_session", ["session_id"])
        .index("by_user", ["user_id"]),

    generation_jobs: defineTable({
        project_id: v.id("projects"),
        capstone_type: v.string(),
        idea_title: v.string(),
        user_id: v.id("users"),
        status: v.string(),
        created_at: v.string(),
        completed_at: v.optional(v.string()),
        error: v.optional(v.string()),
    }).index("by_project", ["project_id"])
        .index("by_user", ["user_id"])
        .index("by_status", ["status"]),
});
