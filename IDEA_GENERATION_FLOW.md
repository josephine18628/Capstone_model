# Idea Generation Flow - How It Works

## Overview
When a user clicks "Generate Ideas" in the idea setup page, the system uses AI to create 10 unique, validated capstone project ideas tailored to their major and preferences.

## Step-by-Step Flow

### 1. **User Input** (`app/project/[id]/idea-setup/page.tsx`)
   - User selects a category (Applied, Thesis, or Entrepreneurship)
   - Optionally provides additional requirements
   - Clicks "Generate Ideas"
   - **Location**: `handleGenerateIdeas()` function (line ~128)

### 2. **API Request** (`app/api/ideas/generate/route.ts`)
   - Frontend sends POST request to `/api/ideas/generate`
   - **Payload includes**:
     - `major`: User's academic major
     - `category`: Selected project category
     - `customInput`: Optional additional requirements
     - `userId`: For tracking generated ideas

### 3. **AI Generation** (`lib/openrouter.ts` + `app/api/ideas/generate/route.ts`)
   - **Function**: `openRouterChatStructured()` (line ~77 in generate route)
   - **Model**: Uses OpenAI GPT-4o-mini via OpenRouter API
   - **Schema**: Strict JSON schema requiring exactly 10 ideas with:
     - `title`: Project title
     - `category`: Applied/Thesis/Entrepreneurship
     - `description`: Detailed description
     - `validationScore`: 0-100 score
     - `complexity`: Beginner/Intermediate/Advanced
     - `timeline`, `teamSize`, `resources`, etc.
   - **Rate Limiting**: 1 request per second to avoid API limits

### 4. **Response Parsing** (`app/api/ideas/generate/route.ts`)
   - Parses JSON response from AI
   - Validates response structure
   - Extracts ideas array (ensures exactly 10 ideas)
   - **Error Handling**: Catches JSON parse errors and empty responses

### 5. **Idea Enrichment** (`app/api/ideas/generate/route.ts`)
   For each generated idea, the system:
   
   **a. Market Research (Tavily API)**
   - Searches web for market trends and industry analysis
   - Finds relevant sources and articles
   - Generates market insights
   - **Location**: `rateLimitedTavilySearch()` (line ~96)
   
   **b. Capstone Database Search (RAG)**
   - Searches Supabase `capstones` table for similar past projects
   - Finds projects that this idea "builds on"
   - Uses keyword matching on significant words (5+ characters)
   - **Location**: Lines ~107-121

### 6. **Database Storage** (`app/api/ideas/generate/route.ts`)
   - **Deduplication**: Checks if user has seen this idea before (max 5 times)
   - **Saves to `ideas` table**:
     - Title, category, major, complexity
     - Description, validation score
     - Tavily research data (JSONB)
   - **Saves to `idea_sources` table**:
     - Web sources from Tavily
     - Related capstones from database
   - **Tracks in `generated_ideas` table**:
     - Prevents showing same idea to user more than 5 times

### 7. **Response to Frontend**
   - Returns array of enriched ideas with:
     - All original fields
     - Market insights
     - Related sources
     - Database IDs for tracking
   - **Location**: Line ~202

### 8. **Display to User** (`app/project/[id]/idea-setup/page.tsx`)
   - Shows ideas in selectable cards
   - Each card displays:
     - Title and description
     - Category badge
     - Complexity badge
     - Validation score
   - User selects one idea to proceed

## Key Files

### Main Generation Logic
- **`app/api/ideas/generate/route.ts`** - Main API route that orchestrates everything
- **`lib/openrouter.ts`** - OpenRouter API wrapper with rate limiting
- **`lib/tavily.ts`** - Tavily web search API wrapper

### Frontend
- **`app/project/[id]/idea-setup/page.tsx`** - UI for idea generation and selection

### Database Tables
- **`ideas`** - Stores all generated ideas
- **`idea_sources`** - Stores web and capstone sources for each idea
- **`generated_ideas`** - Tracks which ideas each user has seen
- **`capstones`** - Historical capstone projects for RAG

## Error Handling

### Fixed Issues
1. **JSON Parse Errors**: Now catches empty or malformed responses
2. **Empty Responses**: Validates that AI actually returned content
3. **API Failures**: Graceful error messages for users
4. **Network Errors**: Proper error handling on frontend

### Error Flow
1. If OpenRouter fails → Returns 500 with error message
2. If response is empty → Returns 500 with specific message
3. If JSON parse fails → Logs error and returns 500
4. If no ideas generated → Returns 500 with helpful message
5. Frontend catches all errors → Shows user-friendly message

## Rate Limiting
- **OpenRouter**: 1 request per second (enforced in `lib/openrouter.ts`)
- **Tavily**: Rate limiting handled in `lib/tavily.ts`

## Data Flow Diagram

```
User Input
    ↓
Frontend (idea-setup/page.tsx)
    ↓
POST /api/ideas/generate
    ↓
OpenRouter API (AI Generation)
    ↓
Parse & Validate JSON
    ↓
For each idea:
    ├─→ Tavily Search (Market Research)
    └─→ Supabase Search (Related Capstones)
    ↓
Enrich Ideas with Sources
    ↓
Save to Database
    ├─→ ideas table
    ├─→ idea_sources table
    └─→ generated_ideas table
    ↓
Return to Frontend
    ↓
Display Ideas to User
```

## Configuration

### Environment Variables Required
- `OPENROUTER_API_KEY` - For AI generation
- `TAVILY_API_KEY` - For web search (if used)
- Supabase connection (via `lib/supabase/server.ts`)

### Model Settings
- **Model**: `nex-agi/deepseek-v3.1-nex-n1:free` (free model for cost-effective generation)
- **Temperature**: 0.2 (low for consistent, structured output)
- **Response Format**: JSON Schema (strict validation)
