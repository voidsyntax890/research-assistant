package com.research.assistant.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ResearchHistoryResponse(

        UUID id,

        String operation,

        String summaryStyle,

        String title,

        String summary,

        List<String> keyPoints,

        List<ConceptResponse> concepts,

        List<String> relatedTopics,

        String answer,

        String question,

        String sourceTitle,

        String sourceUrl,

        Instant createdAt

) {

    public record ConceptResponse(
            String term,
            String explanation
    ) {
    }
}