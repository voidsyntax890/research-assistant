package com.research.assistant;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ResearchRequest {

    @NotBlank(message = "Content must not be empty")
    private String content;

    @NotBlank(message = "Operation must not be empty")
    @Pattern(
            regexp = "summarize|suggest",
            message = "Operation must be either 'summarize' or 'suggest'"
    )
    private String operation;
}