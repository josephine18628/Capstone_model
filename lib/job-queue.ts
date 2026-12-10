/**
 * DEPRECATED: This file uses Supabase and needs to be migrated to Convex
 * 
 * Document generation queue should be moved to convex/documents.ts
 * Use Convex actions and mutations for background job processing
 */

type CapstoneType = 'Applied' | 'Thesis' | 'Entrepreneurship'

interface DocumentJob {
  id: string
  projectId: string
  capstoneType: CapstoneType
  ideaTitle: string
  userId: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  createdAt: Date
  completedAt?: Date
  error?: string
}

export class DocumentGenerationQueue {
  static async addJob(
    projectId: string,
    capstoneType: CapstoneType,
    ideaTitle: string,
    userId: string
  ): Promise<string> {
    console.warn('DocumentGenerationQueue is deprecated. Migrate to Convex.');
    // TODO: Migrate to Convex
    return '';
  }

  static getJobStatus(jobId: string): DocumentJob | null {
    console.warn('DocumentGenerationQueue is deprecated. Migrate to Convex.');
    // TODO: Migrate to Convex
    return null;
  }

  static getAllJobs(): DocumentJob[] {
    console.warn('DocumentGenerationQueue is deprecated. Migrate to Convex.');
    // TODO: Migrate to Convex
    return [];
  }
}
