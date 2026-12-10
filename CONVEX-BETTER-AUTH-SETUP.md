# Convex + Better Auth Setup Guide

This project uses **Convex** as the backend database and **Better Auth** for authentication.

## Architecture Overview

### Backend: Convex
- **Database**: All data is stored in Convex tables (see `convex/schema.ts`)
- **Functions**: Queries, mutations, and actions in `convex/` folder
- **Real-time**: Automatic real-time updates via Convex subscriptions
- **HTTP Endpoints**: Better Auth endpoints via `convex/http.ts`

### Authentication: Better Auth
- **Provider**: Better Auth runs in Convex (`convex/auth.ts`)
- **Client**: `lib/auth.ts` exports auth helpers
- **Session Management**: Automatic via Better Auth + Convex integration
- **User Identity**: Available via `ctx.auth.getUserIdentity()` in Convex functions

## Environment Variables

Create a `.env` file with:

```env
# API Keys
TAVILY_API_KEY=your_tavily_key
OPENROUTER_API_KEY=your_openrouter_key
SEMANTIC_API_KEY=your_semantic_scholar_key

# Convex
CONVEX_DEPLOYMENT=your_deployment_name
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
CONVEX_SITE_URL=https://your-deployment.convex.site

# Better Auth
BETTER_AUTH_SECRET=your_secret_key_here
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Convex
```bash
# Login to Convex
npx convex login

# Initialize or link to existing project
npx convex dev
```

### 3. Deploy Schema
```bash
# The schema will be pushed automatically when you run convex dev
# Or manually:
npx convex deploy
```

### 4. Run Development Server
```bash
# Terminal 1: Start Convex dev server
npx convex dev

# Terminal 2: Start Next.js dev server
npm run dev
```

## Using Authentication

### Register a New User
```typescript
import { signUp } from '@/lib/auth'

await signUp.email({
  email: 'user@example.com',
  password: 'password123',
  name: 'John Doe'
})
```

### Sign In
```typescript
import { signIn } from '@/lib/auth'

await signIn.email({
  email: 'user@example.com',
  password: 'password123'
})
```

### Get Current User in Convex
```typescript
// In any Convex query or mutation
export const myQuery = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');
    
    // Get full user record
    const user = await ctx.db.get(identity.subject as any);
    return user;
  }
})
```

### Get Current User in React
```typescript
import { useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'

function MyComponent() {
  const user = useQuery(api.users.viewer);
  
  if (user === undefined) return <div>Loading...</div>;
  if (user === null) return <div>Not logged in</div>;
  
  return <div>Hello {user.name}</div>;
}
```

## Key Files

### Convex Backend
- `convex/schema.ts` - Database schema
- `convex/auth.ts` - Better Auth configuration
- `convex/auth.config.ts` - Convex auth provider config
- `convex/http.ts` - HTTP endpoints (includes Better Auth)
- `convex/users.ts` - User queries and mutations
- `convex/projects.ts` - Project management
- `convex/ideas.ts` - Idea generation
- `convex/research.ts` - Research management
- `convex/documents.ts` - Document management
- `convex/tasks.ts` - Task management

### Frontend Auth
- `lib/auth.ts` - Auth client helpers
- `app/ConvexClientProvider.tsx` - Convex + Auth provider
- `middleware.ts` - Auth middleware for protected routes
- `app/login/page.tsx` - Login page
- `app/register/page.tsx` - Registration page

## Database Schema

See `convex/schema.ts` for complete schema. Main tables:

### Better Auth Tables
- `users` - User accounts and profiles
- `sessions` - Active sessions
- `accounts` - OAuth accounts
- `verifications` - Email verifications

### Application Tables
- `projects` - Capstone projects
- `project_members` - Team members
- `tasks` - Project tasks
- `documents` - Project documents
- `ideas` - Generated ideas
- `research_sessions` - Research sessions
- `research_items` - Research papers/items

## Migration from Supabase

This project previously used Supabase. All data and authentication has been migrated to Convex + Better Auth.

### Deprecated Files
The following files in `lib/` are deprecated and need migration to Convex:
- `lib/supabase/` - Removed (no longer needed)
- `lib/project-utils.ts` - Use `convex/projects.ts` instead
- `lib/permissions.ts` - Use Convex auth checks instead
- `lib/research-queue.ts` - Use `convex/research.ts` instead
- `lib/job-queue.ts` - Use `convex/documents.ts` instead

## Testing Authentication

Visit `/auth_test_page` to verify Better Auth + Convex integration.

## Resources

- [Convex Documentation](https://docs.convex.dev)
- [Better Auth Documentation](https://www.better-auth.com)
- [Convex + Better Auth Template](https://github.com/get-convex/better-auth)
