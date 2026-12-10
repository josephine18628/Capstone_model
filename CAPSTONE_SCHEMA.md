# Capstone Database Schema for RAG

## Overview
This schema is designed to store capstone project data in a way that optimizes Retrieval Augmented Generation (RAG) for finding similar projects and generating new ideas.

## Main Table: `capstones`

```sql
CREATE TABLE IF NOT EXISTS capstones (
  -- Primary Key
  id BIGSERIAL PRIMARY KEY,
  
  -- Basic Information
  title TEXT NOT NULL,
  abstract TEXT, -- Full abstract/description for RAG
  description TEXT, -- Shorter description/summary
  
  -- Student Information
  student_major TEXT, -- e.g., "Computer Science"
  student_year_group TEXT, -- e.g., "2021"
  
  -- Project Metadata
  capstone_type TEXT NOT NULL, -- e.g., "CS Applied", "Thesis", "Entrepreneurship"
  project_type TEXT, -- "Individual" or "Team"
  team_size INTEGER DEFAULT 1,
  team_members TEXT[], -- Array of team member names if team project
  
  -- Academic Information
  academic_year TEXT, -- e.g., "2020/2021"
  year INTEGER, -- Extracted year for filtering (e.g., 2020)
  supervisors TEXT[], -- Array of supervisor names
  
  -- Categorization & Tags
  tags TEXT[], -- Keywords for filtering and matching
  keywords TEXT[], -- Extracted keywords from abstract
  technologies TEXT[], -- Technologies/frameworks used
  domain TEXT, -- Problem domain (e.g., "E-commerce", "Healthcare")
  
  -- RAG Optimization Fields
  search_vector tsvector, -- Full-text search vector (auto-generated)
  embedding vector(1536), -- Optional: For semantic search (OpenAI embeddings)
  
  -- Additional Data
  image_path TEXT, -- Path to project image
  sources JSONB, -- Additional metadata, links, etc.
  validated BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_capstones_title ON capstones USING gin(to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_capstones_abstract ON capstones USING gin(to_tsvector('english', COALESCE(abstract, '')));
CREATE INDEX IF NOT EXISTS idx_capstones_type ON capstones(capstone_type);
CREATE INDEX IF NOT EXISTS idx_capstones_year ON capstones(year);
CREATE INDEX IF NOT EXISTS idx_capstones_major ON capstones(student_major);
CREATE INDEX IF NOT EXISTS idx_capstones_tags ON capstones USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_capstones_keywords ON capstones USING gin(keywords);
CREATE INDEX IF NOT EXISTS idx_capstones_search_vector ON capstones USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_capstones_embedding ON capstones USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100); -- For pgvector

-- Full-text search vector (auto-updated via trigger)
CREATE OR REPLACE FUNCTION update_capstone_search_vector() RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.abstract, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C') ||
    setweight(to_tsvector('english', array_to_string(COALESCE(NEW.tags, ARRAY[]::TEXT[]), ' ')), 'B') ||
    setweight(to_tsvector('english', array_to_string(COALESCE(NEW.keywords, ARRAY[]::TEXT[]), ' ')), 'C');
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_capstone_search_vector_trigger
  BEFORE INSERT OR UPDATE ON capstones
  FOR EACH ROW
  EXECUTE FUNCTION update_capstone_search_vector();

-- Enable RLS
ALTER TABLE capstones ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Readable by all authenticated users
CREATE POLICY IF NOT EXISTS capstones_select_all ON capstones
  FOR SELECT TO authenticated
  USING (true);
```

## Example Data Insert

```sql
INSERT INTO capstones (
  title,
  abstract,
  description,
  student_major,
  student_year_group,
  capstone_type,
  project_type,
  team_size,
  academic_year,
  year,
  supervisors,
  tags,
  keywords,
  domain,
  image_path
) VALUES (
  'Apuskeleke: Size Finder',
  'The problem of size and fit is one that has plagued women for centuries. With the rise of luxury brands and the quest for exclusivity, we see certain brands sizing in unrealistic manners to continue to keep their demographic to a certain body type. Every brand has a prerogative to choose their audience; however, the issue here is more women tend to feel that there is something wrong with their bodies and aspire to unrealistic body standards. More mainstream brands in an attempt to also earn this exclusivity try their best to follow in the footsteps of these luxury brands. That has left us in a space where every brand has their own sizing metric. For African women, whom these clothes are not made for, what happens when African brands start to size in the same manner as Western brands? To this question, my proposed solution is Apuskeleke – a crowdsourcing and size finder web application that uses a Neural Network to make predictions based on anthropometric data collected on African women.',
  'A web application using Neural Networks to help African women find the right clothing size across different brands.',
  'Computer Science',
  '2021',
  'CS Applied',
  'Individual',
  1,
  '2020/2021',
  2020,
  ARRAY['Todd Warren'],
  ARRAY['fashion', 'machine-learning', 'neural-networks', 'e-commerce', 'african-women', 'size-finder', 'crowdsourcing'],
  ARRAY['clothing', 'sizing', 'anthropometric data', 'neural network', 'african fashion', 'body measurements'],
  'Fashion & E-commerce',
  '../../app_server/images/2022/05-07-2022-20-20-27.png'
);
```

## RAG Query Examples

### 1. Semantic Search by Keywords
```sql
-- Find similar capstones by title and abstract
SELECT 
  id, 
  title, 
  abstract,
  student_major,
  capstone_type,
  ts_rank(search_vector, query) AS rank
FROM capstones, 
  to_tsquery('english', 'fashion & size & (neural | machine)') AS query
WHERE search_vector @@ query
ORDER BY rank DESC
LIMIT 10;
```

### 2. Filter by Type and Year
```sql
-- Find Applied CS projects from recent years
SELECT * FROM capstones
WHERE capstone_type = 'CS Applied'
  AND year >= 2020
ORDER BY year DESC;
```

### 3. Find Similar Projects by Tags
```sql
-- Find projects with similar tags
SELECT 
  c1.*,
  array_length(
    array(
      SELECT unnest(c1.tags) INTERSECT SELECT unnest(c2.tags)
    ), 
    1
  ) AS common_tags
FROM capstones c1
CROSS JOIN capstones c2
WHERE c1.id != c2.id
  AND c1.tags && c2.tags  -- Overlap operator
ORDER BY common_tags DESC
LIMIT 10;
```

### 4. Full-Text Search with Ranking
```sql
-- Search across title, abstract, and tags
SELECT 
  title,
  abstract,
  student_major,
  capstone_type,
  ts_rank_cd(search_vector, query, 32) AS rank
FROM capstones,
  plainto_tsquery('english', 'clothing size finder neural network') AS query
WHERE search_vector @@ query
ORDER BY rank DESC
LIMIT 10;
```

### 5. Semantic Similarity (if using embeddings)
```sql
-- Find semantically similar projects using vector similarity
SELECT 
  title,
  abstract,
  1 - (embedding <=> $1::vector) AS similarity
FROM capstones
WHERE embedding IS NOT NULL
ORDER BY embedding <=> $1::vector
LIMIT 10;
```

## Helper Functions for RAG

```sql
-- Function to extract keywords from text (can be called during insert)
CREATE OR REPLACE FUNCTION extract_keywords(text_content TEXT)
RETURNS TEXT[] AS $$
BEGIN
  -- Simple keyword extraction (can be enhanced with NLP)
  -- This is a placeholder - you might want to use a proper NLP library
  RETURN string_to_array(
    regexp_replace(
      lower(text_content),
      '[^a-z0-9\s]',
      '',
      'g'
    ),
    ' '
  );
END;
$$ LANGUAGE plpgsql;

-- Function to find similar capstones
CREATE OR REPLACE FUNCTION find_similar_capstones(
  search_text TEXT,
  capstone_type_filter TEXT DEFAULT NULL,
  year_filter INTEGER DEFAULT NULL,
  limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
  id BIGINT,
  title TEXT,
  abstract TEXT,
  similarity REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.title,
    c.abstract,
    ts_rank_cd(c.search_vector, plainto_tsquery('english', search_text))::REAL AS similarity
  FROM capstones c
  WHERE c.search_vector @@ plainto_tsquery('english', search_text)
    AND (capstone_type_filter IS NULL OR c.capstone_type = capstone_type_filter)
    AND (year_filter IS NULL OR c.year = year_filter)
  ORDER BY similarity DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;
```

## Usage in Idea Generation

When generating ideas, the system can:

1. **Search for similar projects** using the search vector
2. **Filter by type** (Applied, Thesis, Entrepreneurship)
3. **Match by tags/keywords** to find related work
4. **Extract "builds on" relationships** from similar projects
5. **Use embeddings** for semantic similarity (if pgvector is enabled)

## Migration Script

```sql
-- Migration: Create comprehensive capstones table for RAG
-- This replaces the simple capstones table with a full-featured one

-- Drop old table if exists (be careful in production!)
-- DROP TABLE IF EXISTS capstones CASCADE;

-- Create new table (as shown above)
-- Then create indexes and triggers
-- Then insert your data
```

## Notes

1. **pgvector Extension**: If you want to use semantic embeddings, enable the pgvector extension:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```

2. **Text Search Configuration**: The schema uses 'english' text search config. Adjust for your language needs.

3. **Embeddings**: To populate embeddings, you'll need to:
   - Generate embeddings using OpenAI/OpenRouter
   - Store them in the `embedding` column
   - Use vector similarity search

4. **Data Import**: When importing from your spreadsheet/CSV:
   - Parse the data into the structured format
   - Extract keywords from abstracts
   - Generate tags based on domain knowledge
   - Populate all relevant fields
