# Kowari Product Completion Todo List

> **Last Updated:** January 28, 2025  
> **Product Version:** 1.0 (Development)  
> **Status:** In Progress

---

## 📋 Table of Contents

1. [Priority 1: Database Migration - Supabase to Convex](#priority-1-database-migration---supabase-to-convex)
2. [Priority 2: Question Generation Enhancement (Gideon Research Methods)](#priority-2-question-generation-enhancement-gideon-research-methods)
3. [Priority 3: Teaching Mode - Voice Agent with LiveKit](#priority-3-teaching-mode---voice-agent-with-livekit)
4. [Priority 4: Backend Background Services (Trigger.dev)](#priority-4-backend-background-services-triggerdev)
5. [Priority 5: Seed Paper Identification & Validation](#priority-5-seed-paper-identification--validation)
6. [Priority 6: Paper Synthesis & Research Gap Identification](#priority-6-paper-synthesis--research-gap-identification)
7. [Priority 7: Multi-Agent Research Discussion Layer](#priority-7-multi-agent-research-discussion-layer)
8. [Priority 8: Full Paper Writing System](#priority-8-full-paper-writing-system)
9. [Resources](#resources)
10. [Guidance & Best Practices](#guidance--best-practices)

---

## Priority 1: Database Migration - Supabase to Convex

### Overview
Migrate the entire backend from Supabase (PostgreSQL) to Convex for real-time reactive queries, better TypeScript integration, and simplified backend logic.

### Tasks

#### 1.1 Pre-Migration Planning
- [ ] **Document current Supabase schema** - Export and analyze `shema.sql` (427 lines)
- [ ] **Map Supabase tables to Convex schema**:
  - `ideas` → `ideas` (document store)
  - `generated_ideas` → `generatedIdeas`
  - `user_saved_ideas` → `userSavedIdeas`
  - `capstones` → `capstones`
  - `projects` → `projects`
  - `project_members` → `projectMembers`
  - `users` → `users`
- [ ] **Identify RLS policies** to convert to Convex access control rules
- [ ] **Create migration data export scripts** using Supabase CLI

#### 1.2 Convex Setup
- [ ] Initialize Convex in project: `npx convex dev`
- [ ] Create `convex/schema.ts` with all table definitions
- [ ] Set up Convex dashboard and API keys
- [ ] Configure environment variables for Convex

#### 1.3 Schema Definition (convex/schema.ts)
- [ ] Define `ideas` table with validators
- [ ] Define `generatedIdeas` table (track user idea generation)
- [ ] Define `userSavedIdeas` table
- [ ] Define `capstones` table (RAG data)
- [ ] Define `projects` table with relationships
- [ ] Define `projectMembers` table with roles (owner, member, helper, viewer)
- [ ] Define `users` table linked to Convex auth
- [ ] Add proper indexes for search operations

#### 1.4 Data Migration
- [ ] Export Supabase data to JSONL format
- [ ] Write Convex import scripts
- [ ] Test data integrity after import
- [ ] Set up relationship IDs (v.id() format)

#### 1.5 Code Migration
- [ ] Replace `lib/supabase/client.ts` with Convex client
- [ ] Replace `lib/supabase/server.ts` with Convex API calls
- [ ] Update all API routes in `app/api/`:
  - [ ] `app/api/ideas/` - 7 sub-routes
  - [ ] `app/api/project/` - 8 sub-routes
  - [ ] `app/api/documents/` - 2 sub-routes
  - [ ] `app/api/research/` - 6 sub-routes
  - [ ] `app/api/tasks/` - 1 route
- [ ] Update all components using Supabase:
  - [ ] Dashboard components
  - [ ] Project management components
  - [ ] Research management components
- [ ] Switch authentication from Supabase Auth to Convex Auth
- [ ] Update middleware.ts for new auth system

#### 1.6 Testing & Validation
- [ ] Test all CRUD operations
- [ ] Test real-time subscriptions
- [ ] Test authentication flows (login, register, logout)
- [ ] Run end-to-end tests
- [ ] Performance benchmarking

---

## Priority 2: Question Generation Enhancement (Gideon Research Methods)

### Overview
Improve the current question/idea generation system using Gideon Research Methods to produce higher-quality, more academically rigorous capstone ideas.

### Tasks

#### 2.1 Research & Integration
- [ ] **Document Gideon Research Methods** - Get detailed methodology from Lecturer
- [ ] Analyze current idea generation flow (`IDEA_GENERATION_FLOW.md`)
- [ ] Identify enhancement points in `app/api/ideas/generate/route.ts`
- [ ] Document new validation criteria based on Gideon Methods

#### 2.2 Enhanced Generation Pipeline
- [ ] **Improve AI prompts** with research methodology framework:
  - [ ] Add problem statement validation
  - [ ] Add research question formulation rules
  - [ ] Add hypothesis generation guidelines
  - [ ] Add methodology alignment checks
- [ ] **Enhance RAG with previous capstones**:
  - [ ] Improve keyword extraction (currently 5+ chars)
  - [ ] Add semantic similarity search
  - [ ] Weight more recent capstones higher
- [ ] **Add multi-step validation**:
  - [ ] Feasibility check
  - [ ] Originality verification
  - [ ] Academic rigor assessment

#### 2.3 New Generation Features
- [ ] Add **research question generation** for each idea
- [ ] Add **preliminary literature mapping**
- [ ] Add **methodology suggestions** per capstone type
- [ ] Add **potential supervisor matching** based on domain

#### 2.4 UI Enhancements
- [ ] Show research questions alongside ideas
- [ ] Display methodology recommendations
- [ ] Add "Research Depth" indicators
- [ ] Show related supervisors/advisors

---

## Priority 3: Teaching Mode - Voice Agent with LiveKit

### Overview
Implement a teaching mode using LiveKit Agents SDK (Suki's art of the live agent kit) that allows voice agents to control document reading, highlighting, web searching, and multi-document management.

### Tasks

#### 3.1 LiveKit Agent Setup
- [ ] Set up Python agent environment (Python >= 3.10)
- [ ] Install LiveKit SDK: `pip install livekit-agents`
- [ ] Configure LiveKit Cloud API keys
- [ ] Create agent starter project structure

#### 3.2 Voice Agent Core (STT → LLM → TTS Pipeline)
- [ ] **Configure Speech-to-Text** options:
  - [ ] ElevenLabs STT
  - [ ] Assembly AI
  - [ ] Whisper (OpenAI)
  - [ ] Deepgram
- [ ] **Configure LLM** (uses OpenRouter already):
  - [ ] Claude Sonnet 4 for complex tasks
  - [ ] DeepSeek/Qwen for quick responses
- [ ] **Configure Text-to-Speech**:
  - [ ] ElevenLabs (primary)
  - [ ] PlayHT
  - [ ] Azure TTS

#### 3.3 Document Registry & Control
- [ ] Create `createDocumentRegistry` function:
  ```typescript
  interface DocumentRegistry {
    documents: Document[];
    activeDocument: Document | null;
    highlightedSections: HighlightedSection[];
    viewMode: 'single' | 'split' | 'grid';
  }
  ```
- [ ] Implement document operations:
  - [ ] `openDocument(docId: string)`
  - [ ] `closeDocument(docId: string)`
  - [ ] `highlightSection(start: number, end: number, color: string)`
  - [ ] `scrollTo(position: number)`
  - [ ] `splitView(docIds: string[])`
- [ ] Create `DocumentViewController` component

#### 3.4 Voice-Controlled Features
- [ ] **Document Reading**:
  - [ ] Read aloud selected text
  - [ ] Narrate document sections
  - [ ] Pause/resume reading
  - [ ] Speed control
- [ ] **Document Highlighting**:
  - [ ] Voice command: "Highlight this paragraph"
  - [ ] Voice command: "Mark important points"
  - [ ] Color-coded highlighting by topic
- [ ] **Multi-Document View**:
  - [ ] Side-by-side comparison
  - [ ] Synchronized scrolling
  - [ ] Cross-reference linking
- [ ] **Web Searching**:
  - [ ] Voice-triggered Tavily search
  - [ ] Speak search results
  - [ ] Add results to research session

#### 3.5 Teaching Mode UI
- [ ] Create `TeachingModeOverlay` component
- [ ] Add voice activity indicator
- [ ] Add real-time transcript display
- [ ] Add agent response visualization
- [ ] Add document control panel

#### 3.6 Integration with Existing Features
- [ ] Connect to `research-manager.tsx`
- [ ] Connect to `document-manager.tsx`
- [ ] Connect to `collaborative-editor.tsx`
- [ ] Add teaching mode toggle in project view

---

## Priority 4: Backend Background Services (Trigger.dev)

### Overview
Implement long-running background jobs using Trigger.dev for tasks defined in `documentation/kowari-engines.txt`.

### Tasks

#### 4.1 Trigger.dev Setup
- [ ] Install Trigger.dev: `npm install @trigger.dev/sdk`
- [ ] Create Trigger.dev account and project
- [ ] Configure `trigger.config.ts`
- [ ] Set up environment variables

#### 4.2 Background Job Definitions

##### Text-to-CAD Engine Tasks
- [ ] **CADAM Integration** (`github.com/Adam-CAD/CADAM`):
  - [ ] Create `generateCADFromText` task
  - [ ] Handle file output and storage
  - [ ] Progress tracking for long generations

##### Text-to-App Engine Tasks  
- [ ] **December Integration** (`github.com/ntegrals/december`):
  - [ ] Create `generateAppFromDescription` task
  - [ ] Scaffold project structure
  - [ ] Generate initial code files
- [ ] **Open-Lovable Integration** (`github.com/firecrawl/open-lovable`):
  - [ ] Create `generateUIFromPrompt` task
  - [ ] Handle component generation

##### Text-to-Code Engine Tasks
- [ ] **OpenDevin Integration** (`github.com/AI-App/OpenDevin.OpenDevin`):
  - [ ] Create `generateCodeSolution` task
  - [ ] Create `runAndDebug` task
  - [ ] Handle sandbox execution (E2B)

##### NotebookLM Clone Tasks
- [ ] **Insights-LM Integration** (`github.com/theaiautomators/insights-lm-public`):
  - [ ] Create `generateStudyNotes` task
  - [ ] Create `synthesizeDocuments` task
  - [ ] Create `generateAudioOverview` task (podcast-style)

##### Automation Tasks
- [ ] **Stagehand Integration** (`github.com/browserbase/stagehand`):
  - [ ] Create `automateWebTask` task
  - [ ] Handle browser automation jobs

#### 4.3 Existing Job Queue Migration
- [ ] Migrate `lib/job-queue.ts` (23.6KB) to Trigger.dev:
  - [ ] Document generation jobs
  - [ ] Research queue processing
  - [ ] Idea validation jobs
- [ ] Migrate `lib/research-queue.ts` (8.3KB) to Trigger.dev

#### 4.4 Job Monitoring & Management
- [ ] Set up Trigger.dev dashboard monitoring
- [ ] Add job status endpoints to API
- [ ] Create job progress UI components
- [ ] Implement retry and error handling

---

## Priority 5: Seed Paper Identification & Validation

### Overview
Use user's selected idea + web search + AI to identify and validate the seed/starting paper for building the research knowledge graph.

### Tasks

#### 5.1 Seed Paper Discovery
- [ ] **Create seed paper search API** (`app/api/research/seed-paper/route.ts`):
  - [ ] Accept user idea/topic as input
  - [ ] Search Semantic Scholar, arXiv, OpenAlex, CORE
  - [ ] Return top 10-20 candidate papers
- [ ] **AI-Assisted Selection**:
  - [ ] Score papers by relevance to idea
  - [ ] Assess citation count and impact
  - [ ] Check recency and field alignment
  - [ ] Present top recommendations to user

#### 5.2 User Validation Flow
- [ ] Create `SeedPaperSelection` component
- [ ] Display candidate papers with metadata:
  - Title, authors, abstract
  - Citation count, publication year
  - Venue/journal information
  - AI relevance score
- [ ] Allow user to:
  - [ ] Select a paper as seed
  - [ ] Search for alternative papers
  - [ ] Input a specific paper DOI/URL

#### 5.3 Research Graph Construction
- [ ] **Build citation graph from seed**:
  - [ ] Fetch papers cited by seed (references)
  - [ ] Fetch papers citing seed (citations)
  - [ ] Expand to 2-3 levels deep
- [ ] **Semantic similarity expansion**:
  - [ ] Use embeddings to find related papers
  - [ ] Cluster papers by topic/method
  - [ ] Identify key papers in each cluster
- [ ] **Graph storage**:
  - [ ] Store nodes (papers) in database
  - [ ] Store edges (citations, similarity) 
  - [ ] Track expansion levels and sources

#### 5.4 Graph Visualization
- [ ] Enhance `app/research-graph/` page
- [ ] Create interactive network visualization (D3.js or react-flow)
- [ ] Show paper clusters and relationships
- [ ] Allow filtering by year, topic, citation count

---

## Priority 6: Paper Synthesis & Research Gap Identification

### Overview
For each paper in the validated graph, extract key content and synthesize to identify research gaps.

### Tasks

#### 6.1 Content Extraction Pipeline
- [ ] **Create extraction service** (`lib/paper-extraction.ts`):
  - [ ] Extract Title
  - [ ] Extract Abstract
  - [ ] Extract Introduction
  - [ ] Extract Conclusion
  - [ ] Extract Full text (when available)
- [ ] **PDF Processing**:
  - [ ] Integrate PDF parser (see todo.md options):
    - Dolphin (`github.com/bytedance/Dolphin`)
    - Langextract (`github.com/google/langextract`)
    - Mistral OCR (`mistral.ai/news/mistral-ocr`)
  - [ ] Handle PDF download and storage
  - [ ] Extract structured sections from PDF

#### 6.2 Paper Summarization
- [ ] Create `summarizePaper` function:
  - [ ] Generate structured summary (Abstract, Key Findings, Methods, Contributions)
  - [ ] Extract key terms and concepts
  - [ ] Identify research questions addressed
  - [ ] Extract limitations mentioned
- [ ] Batch summarization with rate limiting

#### 6.3 Research Gap Synthesis
- [ ] **Cross-Paper Analysis**:
  - [ ] Compare methodologies across papers
  - [ ] Identify common assumptions
  - [ ] Find contradicting findings
  - [ ] Spot underexplored areas
- [ ] **Gap Identification AI Pipeline**:
  - [ ] Prompt: "What research questions remain unanswered?"
  - [ ] Prompt: "What methodological gaps exist?"
  - [ ] Prompt: "What populations/contexts are understudied?"
  - [ ] Prompt: "What emerging trends need more research?"
- [ ] **Gap Validation**:
  - [ ] Cross-reference with recent publications
  - [ ] Check for ongoing research (preprints)
  - [ ] Assess feasibility for capstone scope

#### 6.4 User Interface
- [ ] Create `ResearchGapAnalysis` component
- [ ] Display synthesized findings
- [ ] Show identified gaps with supporting evidence
- [ ] Allow gap selection/refinement by user

---

## Priority 7: Multi-Agent Research Discussion Layer

### Overview
Create a multi-agent system where specialized AI agents with different roles collaborate with the user to refine research direction.

### Tasks

#### 7.1 Agent Architecture
- [ ] **Select Framework** (Options):
  - [ ] CrewAI - Role-based, intuitive team modeling
  - [ ] AutoGen - Microsoft, complex conversations
  - [ ] LangGraph - LangChain ecosystem, graph-based
- [ ] Set up chosen framework in project
- [ ] Create base `ResearchAgent` class

#### 7.2 Specialized Agent Roles
- [ ] **Domain Expert Agent**:
  - Role: Deep knowledge in user's research area
  - Capabilities: Literature insights, methodology suggestions
  - Personality: Scholarly, detailed, rigorous
- [ ] **Methodology Advisor Agent**:
  - Role: Research design and methods specialist
  - Capabilities: Study design, data collection suggestions
  - Personality: Pragmatic, systematic, experienced
- [ ] **Devil's Advocate Agent**:
  - Role: Challenge assumptions, find weaknesses
  - Capabilities: Critical analysis, gap identification
  - Personality: Skeptical but constructive
- [ ] **Innovation Scout Agent**:
  - Role: Identify novel angles and approaches
  - Capabilities: Cross-domain connections, emerging trends
  - Personality: Creative, forward-thinking
- [ ] **Scope Guardian Agent**:
  - Role: Ensure capstone feasibility
  - Capabilities: Timeline estimation, resource assessment
  - Personality: Realistic, supportive, practical

#### 7.3 Discussion Flow
- [ ] **Initialize discussion** with:
  - User's research gap selection
  - Synthesized paper findings
  - User's preliminary ideas
- [ ] **Round-robin discussion**:
  - Each agent provides perspective
  - Agents respond to each other
  - User can interject/redirect
- [ ] **Convergence mechanism**:
  - Track discussion topics
  - Identify consensus points
  - Surface remaining disagreements
- [ ] **Agreement protocol**:
  - Formal proposal generation
  - User approval with modifications
  - Final research direction confirmation

#### 7.4 Reference Gathering
- [ ] Allow agents to request additional papers
- [ ] Auto-search based on discussion topics
- [ ] Integrate new findings into conversation
- [ ] Build comprehensive reference list

#### 7.5 Discussion Interface
- [ ] Create `MultiAgentDiscussion` component
- [ ] Show agent avatars and roles
- [ ] Real-time message display
- [ ] User input integration
- [ ] Discussion summary/timeline
- [ ] Export discussion as document

---

## Priority 8: Full Paper Writing System

### Overview
Enable users to write their complete paper with AI agent assistance, from research gap to final submission.

### Tasks

#### 8.1 Paper Structure Generation
- [ ] **Template System**:
  - [ ] Thesis template
  - [ ] Applied project report template
  - [ ] Entrepreneurship business plan template
- [ ] **Section Generation**:
  - [ ] Title and Abstract
  - [ ] Introduction
  - [ ] Literature Review
  - [ ] Research Methodology
  - [ ] Expected Results/Analysis
  - [ ] Discussion
  - [ ] Conclusion
  - [ ] References

#### 8.2 Collaborative Writing Features
- [ ] **AI Co-writing**:
  - [ ] Sentence/paragraph completion
  - [ ] Section expansion
  - [ ] Paraphrasing and rewriting
  - [ ] Academic tone adjustment
- [ ] **Agent Assistance**:
  - [ ] On-demand agent consultation
  - [ ] Citation suggestions
  - [ ] Methodology validation
  - [ ] Argument strengthening

#### 8.3 Reference Management
- [ ] **Auto-citation**:
  - [ ] Integrate papers from research graph
  - [ ] Format citations (APA, IEEE, etc.)
  - [ ] Generate bibliography
- [ ] **In-text references**:
  - [ ] Smart citation insertion
  - [ ] Citation context awareness
  - [ ] Missing citation detection

#### 8.4 Quality Assurance
- [ ] **AI Review Mode**:
  - [ ] Coherence checking
  - [ ] Logical flow analysis
  - [ ] Argument strength assessment
  - [ ] Completeness verification
- [ ] **Plagiarism Prevention**:
  - [ ] Originality checking
  - [ ] Proper paraphrasing suggestions
  - [ ] Citation coverage analysis

#### 8.5 Export & Finalization
- [ ] **Export Formats**:
  - [ ] PDF (formatted)
  - [ ] Word (.docx)
  - [ ] LaTeX
  - [ ] Markdown
- [ ] **Review Workflow**:
  - [ ] Version history
  - [ ] Comment system
  - [ ] Approval checkpoints

---

## Resources

### Database & Backend

| Resource | Description | URL |
|----------|-------------|-----|
| **Convex Documentation** | Getting started with Convex | https://docs.convex.dev |
| **Convex Data Import** | Importing data from PostgreSQL | https://docs.convex.dev/database/import-export |
| **Convex Schema** | Defining schemas in TypeScript | https://docs.convex.dev/database/schemas |
| **Convex Auth** | Authentication setup | https://docs.convex.dev/auth |
| **Trigger.dev Docs** | Background job documentation | https://trigger.dev/docs |

### Voice & AI Agents

| Resource | Description | URL |
|----------|-------------|-----|
| **LiveKit Agents Python** | Voice agent framework | https://docs.livekit.io/agents |
| **LiveKit Examples** | Python agent examples | https://github.com/livekit-examples/python-agents-examples |
| **ElevenLabs API** | Voice synthesis and STT | https://elevenlabs.io/docs |
| **CrewAI** | Multi-agent framework | https://docs.crewai.com |
| **AutoGen** | Microsoft multi-agent | https://microsoft.github.io/autogen |
| **LangGraph** | LangChain multi-agent | https://langchain-ai.github.io/langgraph |

### Research & Academic APIs

| Resource | Description | URL | Rate Limits |
|----------|-------------|-----|-------------|
| **OpenAlex** | Open scientific knowledge graph | https://docs.openalex.org | 100K/day, 10/sec |
| **Semantic Scholar** | Academic paper API | https://api.semanticscholar.org/api-docs | 100 req/5 min |
| **arXiv API** | Preprint repository | https://info.arxiv.org/help/api/basics.html | 1 req/3 sec |
| **CORE API** | Open access papers | https://api.core.ac.uk/docs/v3 | 10K tokens/day |
| **Crossref** | Scholarly metadata | https://api.crossref.org/swagger-ui | 50 req/sec |
| **Tavily** | Web search API | https://docs.tavily.com | Varies by plan |

### PDF Processing

| Resource | Description | URL |
|----------|-------------|-----|
| **Dolphin** | ByteDance PDF parser | https://github.com/bytedance/Dolphin |
| **LangExtract** | Google document extraction | https://github.com/google/langextract |
| **Mistral OCR** | OCR for documents | https://mistral.ai/news/mistral-ocr |

### Engines (from kowari-engines.txt)

| Engine Type | Primary Choice | URL |
|-------------|----------------|-----|
| **Text-to-CAD** | CADAM | https://github.com/Adam-CAD/CADAM |
| **Text-to-App** | December + Open-Lovable | https://github.com/ntegrals/december |
| **Text-to-Code** | OpenDevin | https://github.com/AI-App/OpenDevin.OpenDevin |
| **NotebookLM Clone** | Insights-LM | https://github.com/theaiautomators/insights-lm-public |
| **Automation** | Stagehand | https://github.com/browserbase/stagehand |

### Research Gap Tools

| Tool | Description | URL |
|------|-------------|-----|
| **Anara** | AI gap identification | https://anara.com |
| **SciSpace** | Research gap finder | https://scispace.com |
| **ResearchRabbit** | Literature mapping | https://researchrabbit.ai |
| **Elicit** | AI research assistant | https://elicit.com |
| **Scite.ai** | Citation analysis | https://scite.ai |

---

## Guidance & Best Practices

### 1. Development Workflow

```
For each major feature:
1. Create feature branch: git checkout -b feature/[name]
2. Design API schema/types first
3. Implement backend (Convex functions or API routes)
4. Write integration tests
5. Build frontend components
6. Test end-to-end
7. Document changes
8. PR review → merge
```

### 2. Database Migration Strategy

**Phase 1: Parallel Operation**
- Keep Supabase running
- Set up Convex alongside
- Mirror writes to both systems

**Phase 2: Read Migration**
- Switch reads to Convex gradually
- Monitor for data consistency

**Phase 3: Write Migration**  
- Switch writes to Convex
- Keep Supabase as backup

**Phase 4: Full Cutover**
- Remove Supabase dependencies
- Archive Supabase data

### 3. Agent Design Principles

1. **Single Responsibility**: Each agent has one clear role
2. **Clear Boundaries**: Define what each agent can and cannot do
3. **Graceful Degradation**: Handle agent failures without breaking flow
4. **User Control**: User can always override or redirect agents
5. **Transparency**: Show agent reasoning to build trust

### 4. Background Job Best Practices

1. **Idempotency**: Jobs should be safe to retry
2. **Progress Tracking**: Report progress for long jobs
3. **Timeout Handling**: Set appropriate max durations
4. **Error Logging**: Detailed logs for debugging
5. **Resource Cleanup**: Clean up after job completion

### 5. Research API Rate Limiting

```typescript
// Recommended rate limit configuration
const RATE_LIMITS = {
  semanticScholar: { maxPerMinute: 20, delayMs: 3000 },
  arxiv: { maxPerMinute: 20, delayMs: 3000 },
  openalex: { maxPerSecond: 10, delayMs: 100 },
  core: { maxPerMinute: 10, delayMs: 6000 },
  crossref: { maxPerSecond: 50, delayMs: 20 }
};
```

### 6. Voice Agent Considerations

1. **Latency Optimization**: Keep STT→LLM→TTS pipeline < 2 seconds
2. **Interruption Handling**: Allow user to interrupt agent
3. **Fallback Modes**: Text input when voice unavailable
4. **Privacy**: Inform users about audio processing
5. **Accessibility**: Provide visual alternatives

### 7. Paper Writing Quality

1. **Academic Integrity**: Never generate content without proper attribution
2. **Section Coherence**: Ensure logical flow between sections
3. **Citation Density**: Aim for appropriate citations per section
4. **Originality Balance**: User's voice with AI assistance, not AI-written

### 8. File Organization

```
project/
├── convex/              # Convex backend functions
│   ├── schema.ts        # Database schema
│   ├── queries/         # Read operations
│   ├── mutations/       # Write operations
│   └── actions/         # External API calls
├── agents/              # Voice and multi-agent code
│   ├── livekit/         # LiveKit agent
│   └── research/        # Research agents (CrewAI/AutoGen)
├── lib/                 # Utility libraries
│   ├── triggers/        # Trigger.dev jobs
│   └── extraction/      # Paper content extraction
└── components/
    └── teaching/        # Teaching mode components
```

---

## Progress Tracking

### Completion Status

| Priority | Feature | Status | Progress |
|----------|---------|--------|----------|
| 1 | Supabase → Convex | 🔴 Not Started | 0% |
| 2 | Question Generation | 🔴 Not Started | 0% |
| 3 | Teaching Mode | 🔴 Not Started | 0% |
| 4 | Background Services | 🔴 Not Started | 0% |
| 5 | Seed Paper System | 🔴 Not Started | 0% |
| 6 | Paper Synthesis | 🔴 Not Started | 0% |
| 7 | Multi-Agent Discussion | 🔴 Not Started | 0% |
| 8 | Paper Writing | 🔴 Not Started | 0% |

**Legend**: 🔴 Not Started | 🟡 In Progress | 🟢 Complete

---

## Dependencies & Order

```mermaid
graph TD
    A[1. Convex Migration] --> B[4. Trigger.dev Setup]
    A --> C[5. Seed Paper System]
    B --> D[3. Teaching Mode]
    C --> E[6. Paper Synthesis]
    E --> F[7. Multi-Agent Discussion]
    F --> G[8. Paper Writing]
    H[2. Question Generation] --> C
```

**Recommended Development Order:**
1. ✅ Priority 1: Database migration (foundation)
2. ✅ Priority 2: Question generation (can be parallel)
3. ✅ Priority 4: Background services (needed for heavy tasks)
4. ✅ Priority 5: Seed paper system
5. ✅ Priority 6: Paper synthesis  
6. ✅ Priority 3: Teaching mode (can be parallel with 5-6)
7. ✅ Priority 7: Multi-agent discussion
8. ✅ Priority 8: Paper writing (final integration)

---

*This document should be updated as features are completed. Mark tasks with ✅ when done.*
