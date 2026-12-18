package com.research.assistant.controller;

import java.net.URI;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.research.assistant.dto.ResearchHistoryResponse;
import com.research.assistant.dto.SaveResearchHistoryRequest;
import com.research.assistant.service.ResearchHistoryService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/research/history")
@CrossOrigin(origins = "*")
public class ResearchHistoryController {

    private final ResearchHistoryService researchHistoryService;

    public ResearchHistoryController(
            ResearchHistoryService researchHistoryService
    ) {
        this.researchHistoryService = researchHistoryService;
    }


    // ==========================================
    // SAVE RESEARCH
    // POST /api/research/history
    // ==========================================

    @PostMapping
    public ResponseEntity<ResearchHistoryResponse> saveResearch(
            @Valid @RequestBody SaveResearchHistoryRequest request
    ) {

        ResearchHistoryResponse savedResearch =
                researchHistoryService.saveResearch(request);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(savedResearch.id())
                .toUri();

        return ResponseEntity
                .created(location)
                .body(savedResearch);
    }


    // ==========================================
    // GET ALL RESEARCH HISTORY
    // GET /api/research/history
    // ==========================================

    @GetMapping
    public ResponseEntity<List<ResearchHistoryResponse>> getAllResearch() {

        List<ResearchHistoryResponse> history =
                researchHistoryService.getAllResearch();

        return ResponseEntity.ok(history);
    }


    // ==========================================
    // GET RESEARCH BY ID
    // GET /api/research/history/{id}
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<ResearchHistoryResponse> getResearchById(
            @PathVariable UUID id
    ) {

        return researchHistoryService.getResearchById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }


    // ==========================================
    // DELETE RESEARCH
    // DELETE /api/research/history/{id}
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResearch(
            @PathVariable UUID id
    ) {

        boolean deleted =
                researchHistoryService.deleteResearch(id);

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}