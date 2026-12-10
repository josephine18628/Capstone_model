/**
 * DEPRECATED: This file uses Supabase and needs to be migrated to Convex
 * 
 * Project utilities should be moved to convex/projects.ts
 * Use Convex queries and mutations instead
 */

// Temporarily disabled - needs migration to Convex
export async function getProjectIdFromSlug(slugOrId: string): Promise<string | null> {
  console.warn('getProjectIdFromSlug is deprecated. Use Convex queries instead.');
  // TODO: Migrate to Convex
  return null;
}
