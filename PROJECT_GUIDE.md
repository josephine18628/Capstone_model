# Kowari - Comprehensive Project Guide

## 🎯 Project Overview

Kowari is an AI-powered platform designed to assist 3rd and 4th-year university students in discovering, planning, and executing high-quality capstone projects. The platform leverages AI-powered idea generation, real-time collaboration tools, and comprehensive project management features.

### Core Mission
Transform capstone project development from a daunting task into a structured, collaborative, and academically excellent experience for university students worldwide.

## 🏗️ Technical Architecture

### Tech Stack
- **Frontend**: Next.js 16.1.1 (React 19, TypeScript)
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL with Row Level Security)
- **Authentication**: Supabase Auth
- **AI Integration**: OpenRouter API (GPT-4, Claude, etc.)
- **Web Search**: Tavily API
- **Academic APIs**: Semantic Scholar, arXiv, CORE, OpenAlex
- **Real-time**: WebSocket-based collaboration
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI + shadcn/ui

### Key Dependencies
- `@supabase/ssr`: Server-side Supabase client
- `@tailwindcss/postcss`: Tailwind CSS v4 PostCSS plugin
- `framer-motion`: Animations
- `react-hook-form`: Form management
- `zod`: Schema validation

## 🔧 Configuration & Setup

### Build Configuration (2025 Modern Patterns)
- **Next.js Config**: `next.config.mjs` - Turbopack enabled, React 19 support, console removal in production, TypeScript errors ignored
- **PostCSS Config**: `postcss.config.mjs` - Tailwind CSS v4 with `@tailwindcss/postcss` plugin and autoprefixer
- **TypeScript Config**: `tsconfig.json` - Strict mode, ES2022 target, modern module resolution, no `next-env.d.ts` dependency
- **Tailwind Config**: `tailwind.config.ts` - Custom color palette with CSS variables, extended animations, dark mode support

### Package Management
- **PNPM**: Fast package manager with `sharp` pre-built dependency for image optimization
- **Workspace**: `pnpm-workspace.yaml` for monorepo structure (currently minimal)

### Environment Variables (7 required)
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENROUTER_API_KEY=your_openrouter_key
TAVILY_API_KEY=your_tavily_key
SEMANTIC_SCHOLAR_API_KEY=your_semantic_scholar_key
CORE_API_KEY=your_core_key
ARXIV_API_KEY=your_arxiv_key
```

## 🗄️ Database Schema

### Core Tables

#### Users & Authentication
- **`users`**: User profiles (major, academic_year)
- **`auth.users`**: Supabase authentication (email/password)

#### Ideas & Generation
- **`ideas`**: Generated project ideas with validation scores
- **`user_ideas`**: Many-to-many relationship (users ↔ ideas)
- **`generated_ideas`**: Tracks generated ideas per user (prevents repeats)
- **`capstones`**: Historical capstone data for RAG
- **`idea_sources`**: Web and capstone sources for each idea

#### Projects & Collaboration
- **`projects`**: Main project entities
- **`project_members`**: Project team members with roles
- **`project_invitations`**: Email-based invitations
- **`role_permissions`**: Permission matrix for roles
- **`member_permissions`**: Custom permissions overrides

#### Tasks & Documents
- **`tasks`**: Project tasks with status tracking (todo/in_progress/done)
- **`documents`**: Generated documents with versioning (proposal, technical specs, etc.)

#### Advanced Collaboration
- **`role_permissions`**: Permission matrix for Owner/Member/Helper/Viewer roles
- **`member_permissions`**: Custom permission overrides per user
- **`project_invitations`**: Email-based team invitations with token validation
- **`user_saved_ideas`**: User favorites and saved ideas tracking (Note: This table exists in code but missing from schema.sql)

#### Research & AI Processing
- **`research_sessions`**: AI research queries with background processing
- **`research_items`**: Individual academic papers with summaries and relevance scores
- **`generated_ideas`**: Anti-duplication tracking (max 5 identical ideas per user)

#### Research
- **`research_sessions`**: AI research queries
- **`research_items`**: Individual research papers/results

### Key Relationships
- User → Projects (1:many)
- Projects → Members (1:many)
- Projects → Tasks (1:many)
- Projects → Documents (1:many)
- Projects → Research Sessions (1:many)
- Ideas → Sources (1:many)

## 🔐 Authentication & Authorization

### Authentication Flow
1. **Registration**: Email-based signup via Supabase Auth
2. **Profile Setup**: Major selection, academic year
3. **Session Management**: SSR with cookies (getAll/setAll pattern)

### Role-Based Permissions
- **Owner**: Full access (create, edit, delete, manage members)
- **Member**: Read/write access (limited to 2 main members per project)
- **Helper**: Limited access (read docs/tasks, write with permissions)
- **Viewer**: Read-only access

### Security Features
- Row Level Security (RLS) on all tables
- Email-based invitations for team collaboration
- Permission-based access control
- Secure API routes with proper validation
- Supabase SSR authentication with cookie management
- Input validation using Zod schemas
- SQL injection prevention with parameterized queries
- API rate limiting for external services

## 🤖 AI Integration

### OpenRouter Integration
- **Primary AI Provider**: GPT-4, Claude, Llama models
- **Rate Limiting**: 1 request/second enforcement
- **Structured Output**: JSON Schema validation for consistent responses
- **Cost Optimization**: Free tier models for research tasks

### Idea Generation Pipeline
1. **User Input**: Major + Category + Custom requirements
2. **AI Generation**: 10 structured ideas with validation scores using OpenRouter
3. **Enrichment**: Tavily web search for market validation
4. **RAG Integration**: Cross-reference with historical capstones database
5. **Deduplication**: Track generated ideas per user (max 5 identical ideas)
6. **Feasibility Analysis**: Risk assessment and timeline estimation
7. **Uniqueness Validation**: Platform-wide duplicate checking

### Research Integration

#### Academic APIs
- **Semantic Scholar**: 200M+ papers, citation graphs, 100 req/5min
- **arXiv**: 2M+ STEM papers, full-text access, 1 req/3sec
- **CORE**: 200M+ open access papers, full-text when available, 10,000 tokens/day

#### Web Research (Tavily)
- **Advanced Search**: Context-aware document generation
- **Multi-source Integration**: Academic, technical, market insights
- **Rate Limiting**: 1 request/second with automatic queueing

### Document Generation System

#### Background Job Queue
- **Concurrent Processing**: Max 3 jobs simultaneously
- **Progress Tracking**: Real-time status updates
- **Error Recovery**: Automatic retry mechanisms
- **Resource Optimization**: 2-second delays between document generation

#### Document Types by Capstone Category
- **PRD**: Executive summary, requirements, success metrics (all categories)
- **Thesis**: Abstract, literature review, methodology, analysis (Thesis category)
- **Technical Specs**: Architecture, APIs, deployment (Applied category)
- **Business Plans**: Market analysis, financials, strategy (Entrepreneurship)
- **Test Plans**: QA strategy, automated testing (Applied category)

### AI Model Strategy
- **Premium Models**: Claude Sonnet 4 for complex document generation
- **Free Models**: DeepSeek V3, Llama 3.3 70B for cost-effective summarization
- **Structured Output**: JSON Schema validation for consistent results
- **Rate Limiting**: Built-in enforcement across all AI calls

### Research Capabilities
- **Multi-API Integration**: Semantic Scholar, arXiv, CORE, OpenAlex
- **Rate Limiting**: Respect API limits (100 req/5min for Semantic Scholar)
- **Content Processing**: Abstract + full-text extraction
- **Job Queue**: Background processing for long-running research

## 🎨 Frontend Structure

### App Router Structure
```
/app
├── layout.tsx          # Root layout with theme provider
├── page.tsx            # Landing page
├── globals.css         # Global styles + CSS variables
├── login/page.tsx      # Authentication
├── register/page.tsx   # User registration
├── dashboard/page.tsx  # Main dashboard
├── generate/page.tsx   # AI idea generation
├── project/
│   ├── [id]/page.tsx   # Project workspace
│   └── new/page.tsx    # Project creation
└── api/               # Backend API routes
```

### Key Components

#### Landing Page Components (7 components)
- **Navbar**: Responsive navigation with theme toggle and mobile menu
- **HeroSection**: Animated hero with CTAs, floating UI mockup, and background effects
- **FeaturesBento**: Interactive feature showcase with hover animations and icons
- **HowItWorks**: Step-by-step process with animated illustrations and numbered steps
- **Testimonials**: Social proof carousel with user avatars and quotes
- **CallToAction**: Conversion section with gradient backgrounds and email capture
- **Footer**: Links, contact info, social media, and legal pages

#### Dashboard (`app/dashboard/page.tsx`)
- **Project Grid**: Card-based project display with progress indicators
- **Quick Actions**: Generate ideas, join teams, research shortcuts
- **Notifications**: Real-time alerts with dismissal and prioritization
- **User Profile**: Settings, theme toggle, and account preferences

#### Idea Generation (`app/generate/page.tsx`)
- **Form**: Category + custom requirements with validation
- **Results**: 10 validated ideas with sources, scores, and action buttons
- **Feasibility Analyzer**: Real-time idea validation with market research
- **Saved Ideas**: User favorites management with filtering
- **CustomIdeaForm**: User-submitted idea creation with capstone type selection

#### Project Workspace (`app/project/[id]/page.tsx`)
- **Overview Tab**: Project stats, recent activity, and quick notes
- **Tasks Tab**: Task management with AI creation and status updates
- **Documents Tab**: Document CRUD with AI generation and collaborative editor
- **Editor Tab**: Standalone collaborative editor for new documents
- **Whiteboard Tab**: Interactive canvas for visual ideation
- **Research Tab**: Academic paper search and management
- **Team Tab**: Permission-based team management with role assignment

### UI Components (`components/ui/`)
- **shadcn/ui**: Pre-built accessible components
- **Custom Components**: Theme-aware wrappers
- **Form Components**: React Hook Form integration
- **Data Visualization**: Recharts for analytics

### Specialized Components

#### Landing Page Components (`components/landing/`)
- **Navbar**: Responsive navigation with mobile menu
- **HeroSection**: Animated hero with CTAs and floating UI mockup
- **FeaturesBento**: Feature showcase grid layout
- **HowItWorks**: Step-by-step process explanation
- **Testimonials**: Social proof and user reviews
- **CallToAction**: Final conversion section
- **Footer**: Links, social media, and company info

#### Core Dashboard Components (8+ components)
- **ResearchManager**: Multi-source academic search (Semantic Scholar, arXiv, CORE)
- **TasksManager**: Task CRUD with AI enhancement and status tracking
- **DocumentManager**: Document management with AI generation and file organization
- **TeamManager**: Permission-based team collaboration with role inheritance
- **CollaborativeEditor**: Rich text editor with commenting, live cursors, and version control
- **Whiteboard**: Canvas-based drawing tool with collaborative cursors and export
- **DocumentGenerationStatus**: Real-time job status with animated progress and error handling
- **CustomIdeaForm**: User-submitted idea creation with validation and capstone type selection

#### Utility Components
- **ThemeProvider**: Dark/light/pastel theme management with CSS custom properties
- **ShinyButton**: Animated button with Framer Motion and gradient effects
- **UseMobile**: Responsive breakpoint hook for mobile detection
- **UseToast**: Toast notification system with Shadcn/UI integration

#### Loading States
- **Global Loading**: `app/loading.tsx` (returns null for instant loads)
- **Project Loading**: `app/project/[id]/loading.tsx` (returns null)
- **New Project Loading**: `app/project/new/loading.tsx` (returns null)
- **DocumentGenerationStatus**: Real-time progress with animated icons and status messages

#### Authentication Components
- **Login Page**: Supabase auth with email validation
- **Register Page**: User registration with Ashesi.edu.gh email restriction
- **Auth Logout**: Server-side session termination
- **CustomIdeaForm**: User-submitted idea input form
- **ShinyButton**: Animated call-to-action button

## 🚀 API Routes Structure

### Complete API Routes Structure

#### Authentication
- `POST /api/auth/logout`: Session termination with Supabase SSR

#### Ideas Management (6 endpoints)
- `POST /api/ideas/generate`: AI-powered idea generation with Tavily validation & RAG
- `POST /api/ideas/feasibility`: Risk analysis with timeline estimation (OpenRouter)
- `GET /api/ideas/uniqueness?id={ideaId}`: Check platform-wide popularity
- `POST /api/ideas/save`: Save/unsave ideas (supports custom user-submitted ideas)
- `GET /api/ideas/saved`: Get user's saved ideas from `user_saved_ideas` table
- `POST /api/ideas/validate`: Market validation with Tavily web search

#### Projects (8+ endpoints)
- `POST /api/project/create`: Project creation with optional team setup
- `GET /api/project/[id]`: Project details with full member/task/document data
- `POST /api/project/invite`: Email invitations (Ashesi.edu.gh validation, max 2 main members)
- `GET /api/project/[id]/members`: Permission-based member management
- `PUT /api/project/[id]/members`: Role updates with permission inheritance
- `DELETE /api/project/[id]/members`: Remove members (owner protection)
- `GET /api/project/[id]/tasks`: Task listing with project membership checks
- `POST /api/project/[id]/tasks`: AI-enhanced task creation (optional)
- `GET /api/project/[id]/documents`: Document listing with permission checks
- `POST /api/project/[id]/documents`: Manual document creation
- `GET /api/project/[id]/research`: Research session management
- `POST /api/project/[id]/research`: Web research with Tavily integration
- `GET /api/project/[id]/whiteboard`: Whiteboard document retrieval

#### Research Integration (7 endpoints)
- `POST /api/research/search`: Multi-source academic search (GET/POST support)
- `POST /api/research/web-search`: Tavily web research with document context
- `POST /api/research/sessions`: Background research job queuing
- `GET /api/research/sessions`: Research session history
- `GET /api/research/queue/status?jobId={id}`: Job status polling
- `POST /api/research-sessions/[id]/items`: Add research items to sessions
- `POST /api/research/summarize`: Paper summarization (used internally)

#### Tasks (3 endpoints)
- `PUT /api/tasks/[id]`: Update task status/details with permission checks
- `DELETE /api/tasks/[id]`: Delete tasks with ownership validation

#### Documents (4 endpoints)
- `POST /api/documents/create`: Background AI document generation (job queue)
- `GET /api/documents/create?jobId={id}`: Generation status polling
- `PUT /api/documents/[id]`: Update document content with version tracking
- `GET /api/documents/[id]`: Individual document retrieval (unused in UI)

## 🔄 User Flow

### Primary Journey
1. **Landing** → Registration → Profile Setup
2. **Dashboard** → Generate Ideas → Select Idea
3. **Project Creation** → Team Formation → Development
4. **Collaboration** → Document Generation → Submission

### Key Features by Phase

#### Discovery Phase
- **AI Idea Generation**: 10 validated ideas with 95%+ scores
- **Category Selection**: Entrepreneurship, Thesis, Applied
- **Uniqueness Tracking**: Platform-wide duplicate prevention
- **Source Transparency**: Web + historical capstone references

#### Development Phase
- **Real-time Collaboration**: Shared editing with permissions
- **Task Management**: AI-generated and user-created tasks
- **Document Generation**: PRD, technical specs, mockups
- **Research Integration**: Academic paper search and synthesis

#### Delivery Phase
- **Quality Assurance**: Academic standards validation
- **Export Options**: Multiple format support
- **Citation Management**: Automated referencing
- **Progress Tracking**: Milestone-based completion

## 🎯 Key Technical Challenges

### Performance Optimization
- **AI Rate Limiting**: Respect API limits across providers
- **Database Queries**: Efficient RAG with vector search
- **Real-time Updates**: WebSocket optimization for collaboration
- **Content Processing**: Large document handling and caching

### Security Considerations
- **Data Privacy**: Academic data protection compliance
- **Access Control**: Complex permission matrices
- **API Security**: Secure external API integrations
- **User Data**: Proper data sanitization and validation

### Scalability Requirements
- **Concurrent Users**: Support 1000+ simultaneous users
- **Data Growth**: Efficient handling of research papers/documents
- **AI Processing**: Background job queues for heavy computation
- **Internationalization**: Multi-language support preparation

## 📋 Development Status & TODOs

### Completed Features ✅
- Basic authentication and user management
- AI-powered idea generation with validation
- Project creation and basic collaboration
- Research integration (Tavily + academic APIs)
- Real-time dashboard with project overview
- Responsive landing page with modern design

### In Progress 🚧
- Advanced real-time collaboration features
- Comprehensive document generation system
- Full task management implementation
- Whiteboard functionality
- Email invitation system

### Planned Features 📅
- Operational Transformation for document editing
- Advanced AI editing suite (paraphrasing, tone adjustment)
- Citation management system
- Mobile application development
- Advanced analytics and reporting

## 🔧 Development Guidelines

### Code Organization
- **API Routes**: Feature-based organization (`/api/ideas/`, `/api/project/`)
- **Components**: Logical grouping (`landing/`, `ui/`, `collaborative-editor.tsx`)
- **Lib Files**: Utility functions and external API integrations
- **Database**: Comprehensive schema with proper relationships

### Best Practices
- **TypeScript**: Strict typing throughout the application
- **Error Handling**: Proper try-catch and user feedback
- **Performance**: Lazy loading and code splitting
- **Security**: Input validation and SQL injection prevention
- **Testing**: API route testing and component testing

### Environment Variables
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...

# AI APIs
OPENROUTER_API_KEY=...
TAVILY_API_KEY=...

# Academic APIs (optional)
SEMANTIC_SCHOLAR_API_KEY=...
CORE_API_KEY=...
```

## 🚀 Deployment & Production

### Build Process
- **Next.js Build**: `npm run build`
- **Database Migration**: Supabase schema deployment
- **Environment Setup**: Proper env variable configuration
- **Performance Optimization**: Image optimization and code splitting

### Monitoring & Analytics
- **Error Tracking**: Sentry integration for error monitoring
- **Performance**: Core Web Vitals tracking
- **User Analytics**: Usage patterns and feature adoption
- **AI Metrics**: Model performance and cost tracking

## 🤝 Contributing Guidelines

### Development Workflow
1. **Feature Branch**: Create from `main`
2. **Code Standards**: TypeScript, ESLint, Prettier
3. **Testing**: Unit tests for utilities, integration tests for APIs
4. **Documentation**: Update this guide for new features
5. **PR Review**: Code review required for all changes

### Code Quality
- **Type Safety**: 100% TypeScript coverage
- **Performance**: Optimized queries and rendering
- **Accessibility**: WCAG 2.1 AA compliance
- **Security**: Regular security audits and updates

## 📋 Configuration & Development

### Configuration Files

#### Next.js Configuration (`next.config.mjs`)
```typescript
const nextConfig = {
  typescript: { ignoreBuildErrors: true }, // Development convenience
  images: { unoptimized: true }, // Required for static deployment
}
```

#### PostCSS Configuration (`postcss.config.mjs`)
```javascript
const config = {
  plugins: {
    '@tailwindcss/postcss': {}, // Tailwind CSS v4 PostCSS plugin
    autoprefixer: {},
  },
};
```

#### TypeScript Configuration (`tsconfig.json`)
- **Strict Mode**: Full type safety enabled
- **Path Aliases**: `@/*` for clean imports
- **ESNext Modules**: Modern JavaScript features
- **JSX**: React 19 JSX transform

#### Tailwind Configuration (`tailwind.config.ts`)
- **CSS Variables**: Theme-aware color system
- **Custom Colors**: Silver palette and semantic colors
- **Animations**: Fade, slide, pulse effects
- **Dark Mode**: Class-based theme switching

#### shadcn/ui Configuration (`components.json`)
- **RSC Compatible**: React Server Components support
- **TypeScript**: Full type safety
- **Tailwind CSS**: Integrated styling
- **Lucide Icons**: Icon library integration

### Environment Variables Required

#### Supabase (Required)
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### AI Services (Required)
```bash
OPENROUTER_API_KEY=your_openrouter_api_key
TAVILY_API_KEY=your_tavily_api_key
```

#### Optional Research APIs
```bash
SEMANTIC_SCHOLAR_API_KEY=your_semantic_scholar_key
CORE_API_KEY=your_core_api_key
```

### Development Scripts
- `pnpm dev`: Start development server
- `pnpm build`: Production build
- `pnpm lint`: ESLint checking
- `pnpm start`: Production server

### Key Development Patterns

#### Authentication Pattern
```typescript
// Server-side auth check
const { data: { user } } = await supabase.auth.getUser()
if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
```

#### Permission Checking
```typescript
const hasPermission = await PermissionManager.hasPermission(userId, projectId, 'write_documents')
```

#### AI Integration Pattern
```typescript
const response = await openRouterChatStructured({
  messages: [{ role: 'user', content: prompt }],
  schema: responseSchema,
  temperature: 0.2
})
```

#### Database Queries with RLS
```sql
-- All queries automatically respect user's permissions
select * from projects where owner_id = auth.uid()
```

### Client Libraries & Utilities

#### Supabase Clients (3 variants)
- **`lib/supabase/server.ts`**: SSR client with cookie handling (`getAll`/`setAll` pattern for Tailwind v4 compatibility)
- **`lib/supabase/client.ts`**: Browser client for client components
- **`lib/supabaseBrowser.ts`**: Legacy browser client (used in project creation)

#### AI & Research Clients
- **`lib/openrouter.ts`**: OpenRouter API with rate limiting, structured JSON output, and model selection
- **`lib/tavily.ts`**: Tavily web search with rate limiting and content extraction
- **`lib/research-apis.ts`**: Multi-source academic APIs (Semantic Scholar, arXiv, CORE) with unified interface

#### Job Queues & Background Processing
- **`lib/job-queue.ts`**: Document generation queue (in-memory, max 3 concurrent jobs)
- **`lib/research-queue.ts`**: Research processing queue with job status tracking and cleanup

#### Core Utilities
- **`lib/permissions.ts`**: Role-Based Access Control with permission inheritance and custom overrides
- **`lib/utils.ts`**: Standard utilities (cn function for Tailwind className merging)
- **`hooks/use-mobile.tsx`**: Responsive breakpoint detection (768px)
- **`hooks/use-toast.ts`**: Toast notification management with Shadcn/UI integration

#### Component Architecture Details
- **60+ Shadcn/UI Components**: Fully accessible, theme-aware components
- **Framer Motion Integration**: Smooth animations for ShinyButton and transitions
- **Custom CSS Variables**: HSL-based theming with light/dark mode support
- **Responsive Design**: Mobile-first approach with custom breakpoints

---

**Last Updated**: December 2025
**Version**: 1.1 (Modern 2025 Patterns)
**Documentation Author**: AI Assistant

This guide serves as the comprehensive reference for understanding and contributing to the Kowari platform. The codebase has been successfully updated to use modern 2025 patterns including Next.js 16, React 19, and latest TypeScript configurations. The application runs successfully with Turbopack and all modern optimizations enabled. Regular updates will reflect new features and architectural changes.

### Additional Technical Notes

#### File Structure Details (2025 Modern Patterns)
- **Removed Files**: `styles/globals.css` (old Tailwind v3 config), `next-env.d.ts` (auto-generated, not needed with modern Next.js)
- **Loading Components**: All return `null` for instant page loads (Next.js 16 optimization)
- **Public Assets**: 8 images for landing page (hero sections, testimonials, logos)
- **TypeScript**: Strict mode with ES2022 target and modern module resolution
- **Image Optimization**: Disabled in `next.config.mjs` for development speed
- **React 19**: Latest React with modern JSX transform and concurrent features

#### Code Quality Features
- **ESLint**: Not configured (relies on TypeScript strict mode)
- **Prettier**: Not configured (uses default formatting)
- **Testing**: No test files present (development phase)
- **Error Handling**: Comprehensive try/catch in all API routes
- **Logging**: Console logging for debugging (development only)

#### Performance Optimizations
- **Turbopack**: Enabled for faster development builds
- **In-Memory Queues**: No external job queue (Redis/database) for simplicity
- **Client-Side Caching**: Basic state management without external cache
- **Bundle Analysis**: No bundle analyzer configured

#### Development Workflow
- **Hot Reload**: Next.js 16.1.1 with Turbopack for instant updates
- **Type Checking**: Background TypeScript compilation
- **Error Overlay**: Next.js development error pages
- **Console Logs**: Extensive logging for debugging API calls

The platform represents a sophisticated blend of modern web technologies, AI integration, and academic research tools, designed specifically for Ashesi University capstone projects.
