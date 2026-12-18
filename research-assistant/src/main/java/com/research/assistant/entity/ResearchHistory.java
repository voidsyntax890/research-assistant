package com.research.assistant.entity;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "research_history",
        indexes = {
                @Index(
                        name = "idx_research_history_created_at",
                        columnList = "created_at"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class ResearchHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(
            name = "id",
            nullable = false,
            updatable = false,
            columnDefinition = "uuid"
    )
    private UUID id;

    @Column(
            name = "operation",
            nullable = false,
            length = 20
    )
    private String operation;

    @Column(
            name = "summary_style",
            length = 20
    )
    private String summaryStyle;

    @Column(
            name = "title",
            nullable = false,
            length = 500
    )
    private String title;

    @Column(
            name = "summary",
            columnDefinition = "text"
    )
    private String summary;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "key_points",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private List<String> keyPoints = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "concepts",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private List<ResearchConcept> concepts = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(
            name = "related_topics",
            nullable = false,
            columnDefinition = "jsonb"
    )
    private List<String> relatedTopics = new ArrayList<>();

    @Column(
            name = "answer",
            columnDefinition = "text"
    )
    private String answer;

    @Column(
            name = "question",
            columnDefinition = "text"
    )
    private String question;

    @Column(
            name = "source_title",
            length = 1000
    )
    private String sourceTitle;

    @Column(
            name = "source_url",
            columnDefinition = "text"
    )
    private String sourceUrl;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {

        if (createdAt == null) {
            createdAt = Instant.now();
        }

        if (keyPoints == null) {
            keyPoints = new ArrayList<>();
        }

        if (concepts == null) {
            concepts = new ArrayList<>();
        }

        if (relatedTopics == null) {
            relatedTopics = new ArrayList<>();
        }
    }
}