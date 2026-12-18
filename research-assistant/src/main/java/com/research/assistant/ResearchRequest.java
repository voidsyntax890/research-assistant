package com.research.assistant;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ResearchRequest {

    @NotBlank(message = "Content must not be empty")
    private String content;

    @NotBlank(message = "Operation must not be empty")
    @Pattern(
            regexp = "summarize|suggest|ask|extract",
            message = "Supported operations: summarize, suggest, ask, extract"
    )
    private String operation;

    @Pattern(
            regexp = "concise|detailed|key-points",
            message = "Summary style must be concise, detailed or key-points"
    )
    private String summaryStyle;

    private String question;

    @AssertTrue(message = "Question is required when operation is 'ask'")
    public boolean isQuestionValid() {
        return !"ask".equals(operation)
                || (question != null && !question.isBlank());
    }
}