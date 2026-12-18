package com.research.assistant.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SaveResearchHistoryRequest(

        @NotBlank(message = "Operation is required")
        @Pattern(
                regexp = "summarize|suggest|ask|extract",
                message = "Unsupported research operation"
        )
        String operation,

        @Pattern(
                regexp = "concise|detailed|key-points",
                message = "Unsupported summary style"
        )
        String summaryStyle,

        @NotBlank(message = "Research title is required")
        @Size(max = 500, message = "Title cannot exceed 500 characters")
        String title,

        String summary,

        List<String> keyPoints,

        List<@Valid ConceptItem> concepts,

        List<String> relatedTopics,

        String answer,

        String question,

        @Size(max = 1000, message = "Source title cannot exceed 1000 characters")
        String sourceTitle,

        @Size(max = 2048, message = "Source URL cannot exceed 2048 characters")
        String sourceUrl

) {

    public record ConceptItem(

            @NotBlank(message = "Concept term cannot be empty")
            @Size(max = 200)
            String term,

            @NotBlank(message = "Concept explanation cannot be empty")
            @Size(max = 2000)
            String explanation

    ) {
    }

    @AssertTrue(message = "Question is required for the ask operation")
    public boolean isQuestionValid() {

        return !"ask".equals(operation)
                || (question != null && !question.isBlank());
    }

    @AssertTrue(message = "Summary style can only be supplied for summarize")
    public boolean isSummaryStyleCompatible() {

        return summaryStyle == null
                || "summarize".equals(operation);
    }
}