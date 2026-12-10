/**
 * DEPRECATED: This file uses Supabase and needs to be migrated to Convex
 * 
 * Permission management should be moved to convex/permissions.ts
 * Use Convex queries and mutations with Better Auth identity checks
 */

export type Permission = 
  | 'read_project' | 'write_project' | 'delete_project'
  | 'read_documents' | 'write_documents' | 'delete_documents'
  | 'read_tasks' | 'write_tasks' | 'delete_tasks'
  | 'read_research' | 'write_research' | 'delete_research'
  | 'invite_members' | 'manage_members' | 'manage_permissions'

export type MemberRole = 'owner' | 'member' | 'helper' | 'viewer'

interface UserPermissions {
  role: MemberRole
  permissions: Permission[]
  customPermissions: Permission[]
}

export class PermissionManager {
  static async hasPermission(
    userId: string,
    projectId: string,
    permission: Permission
  ): Promise<boolean> {
    console.warn('PermissionManager is deprecated. Migrate to Convex.');
    // TODO: Migrate to Convex
    return false;
  }

  static async getUserPermissions(
    userId: string,
    projectId: string
  ): Promise<UserPermissions | null> {
    console.warn('PermissionManager is deprecated. Migrate to Convex.');
    // TODO: Migrate to Convex
    return null;
  }
}
