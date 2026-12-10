import { query, mutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";

// Helper to resolve user from identity
async function getAuthenticatedUser(ctx: any) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    let user = await ctx.db.query("users").withIndex("by_email", (q: any) => q.eq("email", identity.email)).unique();
    return user;
}

export const getProjects = query({
    args: {},
    handler: async (ctx) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) return [];
        const userId = user._id;

        // Fetch own projects
        const ownedProjects = await ctx.db
            .query("projects")
            .withIndex("by_owner", (q) => q.eq("owner_id", userId))
            .order("desc")
            .collect();

        // Fetch projects where user is a member
        const memberships = await ctx.db
            .query("project_members")
            .withIndex("by_user", (q) => q.eq("user_id", userId))
            .collect();

        const memberProjectIds = memberships.map((m) => m.project_id);

        const memberProjects = await Promise.all(
            memberProjectIds.map((id) => ctx.db.get(id))
        );

        // Filter out nulls (incase a project was deleted but membership wasn't)
        const validMemberProjects = memberProjects.filter((p) => p !== null);

        const allProjects = [
            ...ownedProjects.map(p => ({ ...p, isOwner: true })),
            ...validMemberProjects.map(p => ({ ...p!, isOwner: false }))
        ];

        // Deduplicate by ID
        const uniqueProjectsMap = new Map();
        for (const p of allProjects) {
            uniqueProjectsMap.set(p._id, p);
        }

        // Sort by creation time desc
        const uniqueProjects = Array.from(uniqueProjectsMap.values()).sort((a, b) => {
            const dateA = a.created_at || "";
            const dateB = b.created_at || "";
            return dateB.localeCompare(dateA);
        });

        return uniqueProjects;
    },
});

export const getProject = query({
    args: { projectId: v.optional(v.id("projects")), slug: v.optional(v.string()) },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) return null;
        const userId = user._id;

        let project = null;
        if (args.slug) {
            project = await ctx.db
                .query("projects")
                .withIndex("by_slug", (q) => q.eq("slug", args.slug!))
                .unique();
        } else if (args.projectId) {
            project = await ctx.db.get(args.projectId);
        }

        if (!project) return null;

        // Check permissions (owner or member)
        let isMember = project.owner_id === userId;
        if (!isMember) {
            const membership = await ctx.db
                .query("project_members")
                .withIndex("by_project_and_user", (q) => q.eq("project_id", project!._id).eq("user_id", userId))
                .unique();
            if (membership) isMember = true;
        }

        if (!isMember) return null;

        // Fetch related data
        const members = await ctx.db
            .query("project_members")
            .withIndex("by_project", q => q.eq("project_id", project!._id))
            .collect();

        const memberDetails = await Promise.all(
            members.map(async (m) => {
                const user = await ctx.db.get(m.user_id);
                return {
                    id: m.user_id, // Keeping ID schema consistent with frontend expectations if possible? 
                    // Frontend expects number, but Convex gives string.
                    // We will update frontend interface.
                    name: user?.name || user?.email || "Unknown",
                    role: m.role,
                    avatar: user?.image || '/placeholder.svg?height=40&width=40'
                };
            })
        );

        const tasks = await ctx.db
            .query("tasks")
            .withIndex("by_project", q => q.eq("project_id", project!._id))
            .collect();

        const documents = await ctx.db
            .query("documents")
            .withIndex("by_project", q => q.eq("project_id", project!._id))
            .collect();

        // Check if idea setup completed
        // Logic: if idea_id is set? Or custom field.
        // Schema has `idea_id: v.optional(v.union(v.id("ideas"), v.null()))`
        const ideaSetupCompleted = !!project.idea_id;

        return {
            project: {
                id: project._id,
                name: project.title,
                description: project.description || '',
                capstone_type: project.capstone_type || 'Applied',
                status: 'In Progress', // Could map from project status if it exists, schema has `status` in project_members but maybe not in projects? 
                // Schema has `projects`... wait, schema projects table doesn't have status field?
                // Step 25 schema: projects: { title, description, slug, owner_id, idea_id, name, capstone_type, created_by... }
                // It DOES NOT have status. It has created_at.
                // I'll default to 'In Progress'.
                progress: 0,
                members: memberDetails,
                tasks: tasks.map(t => ({
                    id: t._id,
                    title: t.title,
                    status: t.status,
                    assigned_to: t.assigned_to
                })),
                documents: documents.map(d => ({
                    id: d._id,
                    title: d.title,
                    doc_type: d.doc_type,
                    updated_at: d._creationTime
                }))
            },
            idea_setup_completed: ideaSetupCompleted
        };
    },
});

export const getProjectInternal = internalQuery({
    args: { projectId: v.id("projects") },
    handler: async (ctx, args) => {
        const project = await ctx.db.get(args.projectId);
        return project;
    },
});

export const inviteMember = mutation({
    args: { projectId: v.id("projects"), email: v.string() },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) throw new Error("Unauthorized");
        const userId = user._id;

        // Email validation
        if (!/^([a-z]+)\.([a-z]+)@ashesi\.edu\.gh$/i.test(args.email)) {
            throw new Error("Email must be first.lastname@ashesi.edu.gh");
        }

        const project = await ctx.db.get(args.projectId);
        if (!project) throw new Error("Project not found");

        // Permission check
        const membership = await ctx.db
            .query("project_members")
            .withIndex("by_project_and_user", (q) => q.eq("project_id", args.projectId).eq("user_id", userId))
            .unique();

        if (!membership && project.owner_id !== userId) {
            throw new Error("You must be a member of the project to invite others");
        }

        // Check member limit (owner + member < 2)
        const members = await ctx.db
            .query("project_members")
            .withIndex("by_project", (q) => q.eq("project_id", args.projectId))
            .collect();

        const mainMembers = members.filter(m => m.role === 'owner' || m.role === 'member');
        if (mainMembers.length >= 2) {
            throw new Error("Project already has two main members");
        }

        // Check if already invited
        const existingInvite = await ctx.db
            .query("project_invitations")
            .withIndex("by_project", q => q.eq("project_id", args.projectId))
            .filter(q => q.eq(q.field("email"), args.email))
            .first();

        if (existingInvite) {
            throw new Error("User already invited");
        }

        const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

        const inviteId = await ctx.db.insert("project_invitations", {
            project_id: args.projectId,
            email: args.email,
            token: token,
            created_at: new Date().toISOString(),
            expires_at: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return { inviteId, token };
    },
});


export const create = mutation({
    args: {
        title: v.string(),
        description: v.string(),
        category: v.string(), // Capstone Type
        mode: v.string(), // 'solo' or 'team'
        teamEmails: v.array(v.string()), // Array of emails
        ideaId: v.optional(v.string()), // Convex ID of the selected idea
        ideaTitle: v.optional(v.string()), // Just for ref/title if needed
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) throw new Error("Unauthorized");
        const userId = user._id;

        // Generate slug from title
        const slugBase = args.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        let slug = slugBase;

        // Ensure uniqueness
        const existing = await ctx.db.query("projects").withIndex("by_slug", q => q.eq("slug", slug)).first();
        if (existing) {
            slug = `${slugBase}-${Date.now()}`;
        }

        let ideaId = undefined;
        if (args.ideaId) {
            ideaId = ctx.db.normalizeId("ideas", args.ideaId);
        }

        const projectId = await ctx.db.insert("projects", {
            title: args.title,
            description: args.description,
            slug: slug,
            owner_id: userId,
            idea_id: ideaId,
            capstone_type: args.category,
            created_by: userId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        });

        // Add creator as owner
        await ctx.db.insert("project_members", {
            project_id: projectId,
            user_id: userId,
            role: "owner",
            status: "active",
            created_at: new Date().toISOString(),
        });

        // Create invitations
        if (args.teamEmails && args.teamEmails.length > 0) {
            for (const email of args.teamEmails) {
                if (!email.trim()) continue;
                // Simple validation
                /* if (!email.includes("@ashesi.edu.gh")) continue; // Optional enforcement */

                const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                await ctx.db.insert("project_invitations", {
                    project_id: projectId,
                    email: email.trim(),
                    token: token,
                    created_at: new Date().toISOString(),
                    expires_at: Date.now() + 7 * 24 * 60 * 60 * 1000,
                });
            }
        }

        return { projectId, projectSlug: slug };
    },
});

// ...

export const updateMemberRole = mutation({
    args: {
        projectId: v.id("projects"),
        userId: v.id("users"),
        role: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) throw new Error("Unauthorized");
        const currentUserId = user._id;

        const project = await ctx.db.get(args.projectId);
        if (!project) throw new Error("Project not found");

        // Only owner can update roles
        if (project.owner_id !== currentUserId) {
            throw new Error("Only project owner can update roles");
        }

        const membership = await ctx.db
            .query("project_members")
            .withIndex("by_project_and_user", q => q.eq("project_id", args.projectId).eq("user_id", args.userId))
            .unique();

        if (!membership) throw new Error("Member not found");

        await ctx.db.patch(membership._id, { role: args.role, updated_at: new Date().toISOString() });
    },
});

export const removeMember = mutation({
    args: {
        projectId: v.id("projects"),
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) throw new Error("Unauthorized");
        const currentUserId = user._id;

        const project = await ctx.db.get(args.projectId);
        if (!project) throw new Error("Project not found");

        // Owner can remove anyone; members can leave (remove themselves)
        if (project.owner_id !== currentUserId && args.userId !== currentUserId) {
            throw new Error("Unauthorized to remove member");
        }

        if (args.userId === project.owner_id) {
            throw new Error("Cannot remove project owner");
        }

        const membership = await ctx.db
            .query("project_members")
            .withIndex("by_project_and_user", q => q.eq("project_id", args.projectId).eq("user_id", args.userId))
            .unique();

        if (!membership) throw new Error("Member not found");

        await ctx.db.delete(membership._id);
    },
});

export const updateProject = mutation({
    args: {
        projectId: v.id("projects"),
        ideaId: v.optional(v.string()),
        idea_setup_completed: v.optional(v.boolean()),
        description: v.optional(v.string()),
        title: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getAuthenticatedUser(ctx);
        if (!user) throw new Error("Unauthorized");
        const userId = user._id;

        const project = await ctx.db.get(args.projectId);
        if (!project) throw new Error("Project not found");

        if (project.owner_id !== userId) {
            throw new Error("Only owner can update project");
        }

        const updateFields: any = {};
        if (args.ideaId !== undefined) {
            const ideaId = ctx.db.normalizeId("ideas", args.ideaId);
            if (ideaId) updateFields.idea_id = ideaId;
        }
        if (args.idea_setup_completed !== undefined) updateFields.idea_setup_completed = args.idea_setup_completed;
        if (args.description !== undefined) updateFields.description = args.description;
        if (args.title !== undefined) updateFields.title = args.title;

        // Use args keys to only update provided fields? 
        // Logic above is manual mapping.

        await ctx.db.patch(args.projectId, {
            ...updateFields,
            updated_at: new Date().toISOString(),
        });
    },
});
