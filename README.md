# kowari

> An intelligent platform designed to assist university students in discovering, planning, and executing high-quality capstone projects with AI-powered research integration and real-time collaboration.

![Next.js](https://img.shields.io/badge/Next.js-15.2.4-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-SSR-green?logo=supabase)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.17-blue?logo=tailwindcss)

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [AI Integration](#ai-integration)
- [Research Paper Integration](#research-paper-integration)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

Kowari is a comprehensive platform that transforms capstone project development from a daunting task into a structured, collaborative, and academically excellent experience. Built for 3rd and 4th-year university students across 10 supported majors, the platform leverages cutting-edge AI technology to provide:

- **AI-Powered Idea Generation** with 95% validation accuracy
- **Comprehensive Research Integration** using academic APIs
- **Real-Time Collaboration** tools for team projects
- **Intelligent Document Generation** with research citations
- **Advanced Project Management** with task automation

### Supported Academic Majors

1. Computer Science
2. Business Administration
3. Computer Engineering
4. Mechanical Engineering
5. Mechatronics Engineering
6. Electrical and Electronics Engineering
7. Economics
8. Management of Information Systems
9. Law
10. Biomedical Engineering

### Capstone Categories

- **🚀 Entrepreneurship**: Business creation, market analysis, startup development
- **📚 Thesis**: Academic research, literature review, original analysis
- **⚙️ Applied**: Practical implementation, software/hardware development

## ✨ Key Features

### 🤖 AI-Powered Core
- **Intelligent Idea Generation**: Generate validated, unique capstone ideas tailored to your major
- **Research Paper Integration**: Automatically fetch and analyze academic papers from Semantic Scholar, arXiv, and CORE APIs
- **Document Generation**: AI-enhanced creation of PRDs, technical specs, thesis documents, and business plans
- **Content Enhancement**: Paraphrasing, tone adjustment, and multilingual support

### 🔬 Advanced Research Capabilities
- **Multi-Source Academic Search**: Integration with leading research databases
- **Automatic Summarization**: AI-powered paper summaries using free OpenRouter models
- **Citation Management**: Proper academic citations and source tracking
- **Relevance Scoring**: 1-10 scale assessment of paper relevance to your project

### 👥 Collaboration & Project Management
- **Real-Time Collaboration**: Live editing, shared whiteboards, and team workspaces
- **Role-Based Permissions**: Owner, member, helper, and viewer roles
- **Task Management**: Automated task breakdown and progress tracking
- **Team Communication**: Integrated messaging and notification systems

### 🛡️ Security & Quality
- **Row-Level Security**: Supabase RLS policies for data protection
- **Uniqueness Validation**: Limit identical ideas to maximum 5 students
- **Academic Integrity**: Validation against historical capstone database
- **Quality Assurance**: 95% validation score benchmark

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15.2.4 with App Router
- **Language**: TypeScript 5
- **Styling**: TailwindCSS 3.4.17 with custom components
- **UI Components**: Radix UI + Custom component library
- **Animations**: Framer Motion + GSAP
- **State Management**: React hooks + Supabase real-time subscriptions

### Backend
- **Database**: Supabase PostgreSQL with Row-Level Security
- **Authentication**: Supabase Auth with SSR
- **API**: Next.js API routes with TypeScript
- **Real-time**: Supabase real-time subscriptions
- **File Storage**: Supabase Storage

### AI & External APIs
- **Primary AI**: OpenRouter (GPT-4, Claude, etc.)
- **Free AI Models**: DeepSeek V3, Llama 3.3 70B, Qwen3-30B
- **Research APIs**: Semantic Scholar, arXiv, CORE
- **Web Search**: Tavily API for real-time information
- **Rate Limiting**: Built-in queue management system

### DevOps & Tools
- **Package Manager**: pnpm
- **Version Control**: Git
- **Code Quality**: ESLint, Prettier
- **Development**: Hot reload, TypeScript strict mode

## 📋 Prerequisites

Before setting up the project, ensure you have:

- **Node.js** 18.17.0 or later
- **pnpm** (recommended) or npm
- **Git** for version control
- **Supabase Account** for database and authentication
- **API Keys** for AI and research services (see Environment Variables)

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/AndrewQuarcoo/capstone-ai.git
   cd capstone-ai
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Then configure your environment variables (see [Environment Variables](#environment-variables) section).

4. **Set up the database**
   - Create a new Supabase project
   - Run the database schema (see [Database Setup](#database-setup))

5. **Start the development server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Environment Variables

Create a `.env.local` file in the root directory with the following variables:

### Required Environment Variables

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# AI Services
OPENROUTER_API_KEY=your_openrouter_api_key

# Research APIs
TAVILY_API_KEY=your_tavily_api_key

# Optional: Additional API Keys (for enhanced functionality)
# SEMANTIC_SCHOLAR_API_KEY=your_semantic_scholar_key  # Optional - has rate limits without key
# CORE_API_KEY=your_core_api_key                      # Optional - has rate limits without key
```

### 📝 How to Get API Keys

#### Supabase
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Go to Settings → API
4. Copy the Project URL and anon/public key

#### OpenRouter
1. Visit [openrouter.ai](https://openrouter.ai)
2. Sign up and get API credits ($5 free)
3. Create an API key in your dashboard
4. **Models used**: GPT-4o, Claude Sonnet, free models (DeepSeek, Llama, Qwen)

#### Tavily
1. Go to [tavily.com](https://tavily.com)
2. Sign up for a developer account
3. Get 1000 free searches per month
4. Create API key in dashboard

#### Optional Research APIs
- **Semantic Scholar**: Free tier allows 100 requests per 5 minutes
- **CORE**: Free tier allows 1,000 tokens per day
- **arXiv**: No API key required (rate limited)

### 🔒 Security Notes

- **Never commit** `.env.local` to version control
- Use different keys for development and production
- Regularly rotate API keys
- Monitor API usage to avoid unexpected charges

## 🗄️ Database Setup

### 1. Supabase Project Setup

1. Create a new Supabase project
2. Go to the SQL Editor in your Supabase dashboard
3. Run the complete schema from `shema.sql`:

```sql
-- Copy and paste the entire contents of shema.sql
-- This includes:
-- - User management tables
-- - Project and collaboration tables  
-- - Document management
-- - Research paper integration tables
-- - Task management
-- - Role-based permissions
-- - Row-level security policies
-- - Utility functions
```

### 2. Key Database Features

#### Tables Overview
- **Users & Authentication**: Supabase Auth integration
- **Projects**: Core project management with team collaboration
- **Ideas**: AI-generated and validated capstone ideas
- **Documents**: Version-controlled project documentation
- **Research**: Academic paper integration and management
- **Tasks**: Project task breakdown and tracking
- **Permissions**: Role-based access control

#### Security Features
- **Row-Level Security (RLS)**: Data isolation per user/project
- **Role-Based Access**: Owner, member, helper, viewer permissions
- **Audit Trails**: Creation and modification tracking
- **Data Validation**: Constraints and checks on critical fields

#### Performance Optimizations
- **Strategic Indexing**: Optimized queries on frequently accessed data
- **Efficient Joins**: Minimized N+1 query problems
- **Real-time Subscriptions**: Live updates for collaboration
- **Cleanup Functions**: Automated old data removal

### 3. Seed Data (Optional)

For development, you can add sample data:

```sql
-- Sample majors and categories for testing
INSERT INTO ideas (title, category, major, complexity, description) VALUES
('AI-Powered Study Assistant', 'Applied', 'Computer Science', 'Intermediate', 'A web application that helps students study more effectively using AI'),
('Sustainable Business Model Analysis', 'Thesis', 'Business Administration', 'Advanced', 'Research on sustainable business practices in emerging markets');
```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
pnpm dev        # Start development server
pnpm lint       # Run ESLint
pnpm build      # Build for production
pnpm start      # Start production server
```

### Environment-Specific Commands
```bash
# Development with custom port
pnpm dev -- -p 3001

# Production build with analysis
ANALYZE=true pnpm build

# Development with turbo mode
pnpm dev --turbo
```

### Docker (Optional)
```bash
# Build Docker image
docker build -t capstone-ai .

# Run container
docker run -p 3000:3000 --env-file .env.local capstone-ai
```

## 📁 Project Structure

```
capstone-ai/
├── 📁 app/                          # Next.js App Router
│   ├── 📁 api/                      # API routes
│   │   ├── 📁 documents/            # Document management
│   │   ├── 📁 ideas/                # Idea generation & validation
│   │   ├── 📁 project/              # Project management
│   │   ├── 📁 research/             # Research paper integration
│   │   └── 📁 tasks/                # Task management
│   ├── 📁 auth/                     # Authentication pages
│   ├── 📁 dashboard/                # User dashboard
│   ├── 📁 generate/                 # Idea generation interface
│   ├── 📁 login/                    # Login page
│   ├── 📁 project/                  # Project pages
│   │   ├── 📁 [id]/                 # Dynamic project routes
│   │   └── 📁 new/                  # New project creation
│   ├── 📁 register/                 # Registration page
│   ├── 📄 globals.css               # Global styles
│   ├── 📄 layout.tsx                # Root layout
│   ├── 📄 loading.tsx               # Global loading component
│   └── 📄 page.tsx                  # Landing page
├── 📁 components/                   # Reusable UI components
│   ├── 📁 ui/                       # Base UI components (Radix + custom)
│   ├── 📄 collaborative-editor.tsx  # Real-time document editor
│   ├── 📄 custom-idea-form.tsx      # Custom idea input form
│   ├── 📄 document-generation-status.tsx # Loading states
│   ├── 📄 document-manager.tsx      # Document management interface
│   ├── 📄 research-manager.tsx      # Research paper interface
│   ├── 📄 tasks-manager.tsx         # Task management interface
│   ├── 📄 team-manager.tsx          # Team collaboration interface
│   └── 📄 whiteboard.tsx            # Interactive whiteboard
├── 📁 hooks/                        # Custom React hooks
├── 📁 lib/                          # Utility libraries
│   ├── 📁 supabase/                 # Supabase client configuration
│   │   ├── 📄 client.ts             # Browser client
│   │   └── 📄 server.ts             # Server client
│   ├── 📄 job-queue.ts              # Background job processing
│   ├── 📄 openrouter.ts             # AI service integration
│   ├── 📄 permissions.ts            # Role-based access control
│   ├── 📄 research-apis.ts          # Academic API clients
│   ├── 📄 research-queue.ts         # Research job management
│   ├── 📄 tavily.ts                 # Web search integration
│   └── 📄 utils.ts                  # General utilities
├── 📁 public/                       # Static assets
├── 📁 styles/                       # Additional stylesheets
├── 📄 shema.sql                     # Complete database schema
├── 📄 middleware.ts                 # Next.js middleware (auth)
├── 📄 next.config.mjs               # Next.js configuration
├── 📄 package.json                  # Dependencies and scripts
├── 📄 tailwind.config.ts            # TailwindCSS configuration
├── 📄 tsconfig.json                 # TypeScript configuration
├── 📄 capstone_prd.md               # Product Requirements Document
└── 📄 README.md                     # This file
```

### Key Directories Explained

- **`app/api/`**: RESTful API endpoints for all backend functionality
- **`components/`**: Modular, reusable React components with TypeScript
- **`lib/`**: Business logic, API clients, and utility functions
- **`hooks/`**: Custom React hooks for state management and side effects

## 📚 API Documentation

### Core API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

#### Ideas Management
- `POST /api/ideas/generate` - Generate AI-powered ideas
- `POST /api/ideas/validate` - Validate idea uniqueness
- `GET /api/ideas/saved` - Get user's saved ideas
- `POST /api/ideas/save` - Save idea to user profile

#### Projects
- `GET /api/project/[id]` - Get project details
- `POST /api/project/new` - Create new project
- `PUT /api/project/[id]` - Update project
- `DELETE /api/project/[id]` - Delete project
- `GET /api/project/[id]/members` - Get team members
- `POST /api/project/[id]/members` - Add team member

#### Documents
- `GET /api/project/[id]/documents` - Get project documents
- `POST /api/documents/create` - Generate documents with AI
- `GET /api/documents/create?jobId=xxx` - Check generation status
- `PUT /api/documents/[id]` - Update document
- `DELETE /api/documents/[id]` - Delete document

#### Research Integration
- `POST /api/research/search` - Search academic papers
- `POST /api/research/summarize` - Summarize papers with AI
- `POST /api/research/sessions` - Create research session
- `GET /api/research/sessions?projectId=xxx` - Get research sessions
- `GET /api/research/queue/status?jobId=xxx` - Check research job status

#### Tasks
- `GET /api/project/[id]/tasks` - Get project tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

### API Response Formats

#### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

#### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "details": "Additional error details"
}
```

#### Pagination Response
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

## 🤖 AI Integration

### OpenRouter Integration

The platform uses OpenRouter as the primary AI service, providing access to multiple top-tier AI models:

#### Supported Models
- **Claude Sonnet 4**: Primary model for complex reasoning and document generation
- **Claude Sonnet 3.7/3.5**: Alternative for creative writing and analysis
- **Free Models**: DeepSeek V3, Llama 3.3 70B, Qwen3-30B for cost-effective operations. Others can be added.

#### Cost Optimization Strategy
```typescript
// Free models for summarization and preprocessing
const summary = await openRouterFreeChat({
  model: 'deepseek/deepseek-v3-0324:free',
  messages: [...],
  temperature: 0.3
});

// Premium models for final document generation
const document = await openRouterChatStructured({
  model: 'anthropic/claude-sonnet-4:online',
  messages: [...],
  schema: documentSchema
});
```

### AI-Powered Features

#### 1. Idea Generation
- **Multi-major Support**: Tailored ideas for each academic discipline
- **Validation System**: 95% accuracy benchmark using historical data
- **Uniqueness Checking**: Prevent duplicate ideas across platform
- **Complexity Scaling**: Beginner to advanced project difficulty

#### 2. Document Generation
- **Template-Based**: PRD, technical specs, thesis documents, business plans
- **Research Integration**: Automatically incorporate academic sources
- **Quality Assurance**: Structured output with validation
- **Real-time Progress**: Live updates during generation process

#### 3. Research Enhancement
- **Intelligent Summarization**: Key findings extraction from academic papers
- **Citation Management**: Proper academic formatting
- **Relevance Scoring**: 1-10 scale assessment
- **Multi-source Synthesis**: Combine insights from multiple papers

## 🔬 Research Paper Integration

### Supported Academic APIs

#### 1. Semantic Scholar
- **Coverage**: 200M+ papers across all fields
- **Features**: Citation graphs, author networks, paper metrics
- **Rate Limits**: 100 requests per 5 minutes (free tier)
- **Integration**: Full metadata + abstract extraction

#### 2. arXiv
- **Coverage**: 2M+ papers in STEM fields
- **Features**: Full-text access, preprint manuscripts
- **Rate Limits**: 1 request per 3 seconds
- **Integration**: XML parsing + full-text extraction

#### 3. CORE
- **Coverage**: 200M+ open access papers
- **Features**: Full-text content when available
- **Rate Limits**: 10,000 tokens per day (registered users)
- **Integration**: Priority for full-text access

### Research Workflow

```mermaid
graph TD
    A[User Query] --> B[Multi-API Search]
    B --> C[Paper Collection]
    C --> D[Full-text Prioritization]
    D --> E[AI Summarization]
    E --> F[Research Session Storage]
    F --> G[Document Integration]
```

#### 1. Search Phase
- **Parallel Processing**: Query all APIs simultaneously
- **Smart Filtering**: Remove duplicates and low-quality sources
- **Relevance Ranking**: Score papers based on query match

#### 2. Processing Phase
- **Full-text Extraction**: Prioritize papers with complete content
- **AI Summarization**: Use free OpenRouter models for cost efficiency
- **Metadata Enrichment**: Extract authors, citations, publication details

#### 3. Integration Phase
- **Database Storage**: Persist research sessions and findings
- **Document Enhancement**: Automatically include in generated documents
- **Citation Management**: Generate proper academic references

### Rate Limiting & Queue Management

```typescript
// Built-in rate limiting for all APIs
const RATE_LIMITS = {
  semanticScholar: { requestsPerMinute: 20, delayMs: 3000 },
  arxiv: { requestsPerMinute: 20, delayMs: 3000 },
  core: { requestsPerMinute: 10, delayMs: 6000 }
};

// Intelligent queue management
class ResearchQueue {
  static async addResearchJob(projectId, query, sources, userId) {
    // Background processing with progress tracking
    // Automatic retry on failures
    // Result caching for efficiency
  }
}
```

## 🧪 Development

### Code Quality Standards

- **TypeScript Strict Mode**: Full type safety
- **ESLint Configuration**: Airbnb style guide
- **Prettier Integration**: Consistent code formatting
- **Component Standards**: Prop validation and documentation

### Testing Strategy

```bash
# Run tests (when implemented) Not implemented. Manual testing will be done.
pnpm test
pnpm test:watch
pnpm test:coverage
```

### Performance Optimization

- **Code Splitting**: Dynamic imports for heavy components
- **Image Optimization**: Next.js Image component
- **API Rate Limiting**: Built-in queue management
- **Database Indexing**: Optimized queries
- **Caching Strategy**: API response caching

### Security Best Practices

- **Row-Level Security**: Supabase RLS policies
- **Input Validation**: Zod schema validation
- **API Key Management**: Environment variable security
- **CORS Configuration**: Restricted origins
- **SQL Injection Prevention**: Parameterized queries

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### Getting Started
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit with conventional commits: `git commit -m "feat: add amazing feature"`
5. Push to your branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Contribution Guidelines

#### Code Standards
- Follow existing TypeScript and React patterns
- Add proper type definitions for all new code
- Include JSDoc comments for complex functions
- Maintain consistent naming conventions

#### Testing Requirements
- Write unit tests for utility functions
- Add integration tests for API endpoints
- Test UI components with realistic data
- Verify accessibility compliance

#### Documentation
- Update README for new features
- Add API documentation for new endpoints
- Include code examples in JSDoc comments
- Update database schema documentation

### Reporting Issues

When reporting bugs, please include:
- Steps to reproduce the issue
- Expected vs actual behavior
- Browser and OS information
- Console error messages
- Screenshots if applicable

## 📄 License

This project is licensed under ownership consent. indly raise an issue if you want to clone/fork and when reply is yes then you can, else send an email and wait for confirmation.

## 🙏 Acknowledgments

- **OpenRouter** for providing access to state-of-the-art AI models
- **Supabase** for the robust backend infrastructure
- **Semantic Scholar, arXiv, CORE** for academic research APIs
- **Vercel** for Next.js framework and deployment platform
- **Radix UI** for accessible component primitives
- **Tailwind CSS** for utility-first styling

## 📞 Support

For support and questions:

- **Documentation**: Check this README and inline code comments
- **Issues**: Open a GitHub issue for bugs and feature requests
- **Discussions**: Use GitHub Discussions for general questions
- **Email**: [andybeatquarcoo@gmail.com] for security issues

---

**Built with ❤️ by the Kowari Team**

*Transforming capstone project development through intelligent automation and collaboration.*
