package com.research.assistant.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.research.assistant.dto.ResearchHistoryResponse;
import com.research.assistant.dto.SaveResearchHistoryRequest;

import com.research.assistant.entity.ResearchConcept;
import com.research.assistant.entity.ResearchHistory;

import com.research.assistant.repository.ResearchHistoryRepository;

@Service
@Transactional(readOnly = true)
public class ResearchHistoryService {

    private final ResearchHistoryRepository researchHistoryRepository;

    public ResearchHistoryService(
            ResearchHistoryRepository researchHistoryRepository
    ) {
        this.researchHistoryRepository = researchHistoryRepository;
    }

    // ==========================================
    // SAVE RESEARCH HISTORY
    // ==========================================

    @Transactional
    public ResearchHistoryResponse saveResearch(
            SaveResearchHistoryRequest request
    ) {

        ResearchHistory history = new ResearchHistory();

        history.setOperation(request.operation());
        history.setSummaryStyle(request.summaryStyle());
        history.setTitle(request.title().trim());

        history.setSummary(request.summary());
        history.setAnswer(request.answer());
        history.setQuestion(request.question());

        history.setSourceTitle(request.sourceTitle());
        history.setSourceUrl(request.sourceUrl());

        history.setKeyPoints(
                request.keyPoints() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(request.keyPoints())
        );

        history.setRelatedTopics(
                request.relatedTopics() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(request.relatedTopics())
        );

        history.setConcepts(mapConcepts(request.concepts()));

        ResearchHistory savedHistory =
                researchHistoryRepository.save(history);

        return mapToResponse(savedHistory);
    }


    // ==========================================
    // GET ALL RESEARCH HISTORY
    // ==========================================

    public List<ResearchHistoryResponse> getAllResearch() {

        return researchHistoryRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // ==========================================
    // GET RESEARCH BY ID
    // ==========================================

    public Optional<ResearchHistoryResponse> getResearchById(
            UUID id
    ) {

        return researchHistoryRepository.findById(id)
                .map(this::mapToResponse);
    }


    // ==========================================
    // DELETE RESEARCH HISTORY
    // ==========================================

    @Transactional
    public boolean deleteResearch(UUID id) {

        Optional<ResearchHistory> history =
                researchHistoryRepository.findById(id);

        if (history.isEmpty()) {
            return false;
        }

        researchHistoryRepository.delete(history.get());

        return true;
    }


    // ==========================================
    // MAP REQUEST CONCEPTS TO ENTITY CONCEPTS
    // ==========================================

    private List<ResearchConcept> mapConcepts(
            List<SaveResearchHistoryRequest.ConceptItem> concepts
    ) {

        if (concepts == null) {
            return new ArrayList<>();
        }

        return concepts.stream()
                .map(concept -> new ResearchConcept(
                        concept.term(),
                        concept.explanation()
                ))
                .toList();
    }


    // ==========================================
    // MAP ENTITY TO RESPONSE DTO
    // ==========================================

    private ResearchHistoryResponse mapToResponse(
            ResearchHistory history
    ) {

        List<ResearchHistoryResponse.ConceptResponse> concepts =
                history.getConcepts() == null
                        ? List.of()
                        : history.getConcepts()
                                .stream()
                                .map(concept ->
                                        new ResearchHistoryResponse.ConceptResponse(
                                                concept.term(),
                                                concept.explanation()
                                        )
                                )
                                .toList();

        return new ResearchHistoryResponse(

                history.getId(),

                history.getOperation(),

                history.getSummaryStyle(),

                history.getTitle(),

                history.getSummary(),

                history.getKeyPoints() == null
                        ? List.of()
                        : history.getKeyPoints(),

                concepts,

                history.getRelatedTopics() == null
                        ? List.of()
                        : history.getRelatedTopics(),

                history.getAnswer(),

                history.getQuestion(),

                history.getSourceTitle(),

                history.getSourceUrl(),

                history.getCreatedAt()
        );
    }
}