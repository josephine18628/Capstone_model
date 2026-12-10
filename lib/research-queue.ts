/**
 * DEPRECATED: This file uses Supabase and needs to be migrated to Convex
 * 
 * Research queue management should be moved to convex/research.ts
 * Use Convex actions and mutations for background job processing
 */

interface ResearchJob {
  id: string
  projectId: string
  query: string
  sources: ('semantic-scholar' | 'arxiv' | 'core')[]
  status: 'pending' | 'processing' | 'completed' | 'failed'
  userId: string
  createdAt: Date
  completedAt?: Date
  error?: string
  results?: {
    papers: any[]
    summaries: any[]
    combinedContext: string
  }
}

export class ResearchQueue {
  static async addResearchJob(
    projectId: string,
    query: string,
    sources: ('semantic-scholar' | 'arxiv' | 'core')[] = ['semantic-scholar', 'arxiv', 'core'],
    userId: string
  ): Promise<string> {
    console.warn('ResearchQueue is deprecated. Migrate to Convex.');
    // TODO: Migrate to Convex
    return '';
  }

  static async getProjectResearchSessions(projectId: string): Promise<any[]> {
    console.warn('ResearchQueue is deprecated. Migrate to Convex.');
    // TODO: Migrate to Convex
    return [];
  }
}
