-- ==========================================
-- V1: CREATE RESEARCH HISTORY TABLE
-- ==========================================

CREATE TABLE research_history (

    id UUID PRIMARY KEY,

    operation VARCHAR(20) NOT NULL,

    summary_style VARCHAR(20),

    title VARCHAR(500) NOT NULL,

    summary TEXT,

    key_points JSONB NOT NULL DEFAULT '[]'::jsonb,

    concepts JSONB NOT NULL DEFAULT '[]'::jsonb,

    related_topics JSONB NOT NULL DEFAULT '[]'::jsonb,

    answer TEXT,

    question TEXT,

    source_title VARCHAR(1000),

    source_url TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Supported research operations
    CONSTRAINT chk_research_operation
        CHECK (
            operation IN (
                'summarize',
                'suggest',
                'ask',
                'extract'
            )
        ),

    -- Supported summary styles
    CONSTRAINT chk_research_summary_style
        CHECK (
            summary_style IS NULL
            OR summary_style IN (
                'concise',
                'detailed',
                'key-points'
            )
        ),

    -- Summary style is only relevant to summarization
    CONSTRAINT chk_summary_style_operation
        CHECK (
            summary_style IS NULL
            OR operation = 'summarize'
        ),

    -- Q&A must have a question
    CONSTRAINT chk_research_question
        CHECK (
            operation <> 'ask'
            OR (
                question IS NOT NULL
                AND LENGTH(TRIM(question)) > 0
            )
        ),

    -- Ensure collection fields contain JSON arrays
    CONSTRAINT chk_key_points_array
        CHECK (jsonb_typeof(key_points) = 'array'),

    CONSTRAINT chk_concepts_array
        CHECK (jsonb_typeof(concepts) = 'array'),

    CONSTRAINT chk_related_topics_array
        CHECK (jsonb_typeof(related_topics) = 'array')

);


-- ==========================================
-- INDEX FOR RESEARCH HISTORY
-- ==========================================

CREATE INDEX idx_research_history_created_at
ON research_history (created_at DESC);