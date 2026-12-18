package com.research.assistant;

import java.util.List;

public record ResearchResult(

        String operation,

        String title,

        String summary,

        List<String> keyPoints,

        List<Concept> concepts,

        List<String> relatedTopics,

        String answer

) {

    public record Concept(
            String term,
            String explanation
    ) {
    }
}