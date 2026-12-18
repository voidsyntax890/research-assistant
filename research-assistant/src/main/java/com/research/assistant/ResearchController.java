package com.research.assistant;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;

@RestController
@RequestMapping("/api/research")
@CrossOrigin(
        origins = "${app.cors.extension-origin}",
        methods = {RequestMethod.POST},
        allowedHeaders = {"Content-Type", "Accept"},
        maxAge = 3600
)
@AllArgsConstructor
public class ResearchController {

    private final ResearchService researchService;

    @PostMapping("/process")
    public ResponseEntity<ResearchResult> processContent(
            @Valid @RequestBody ResearchRequest request
    ) {

        ResearchResult result =
                researchService.processContent(request);

        return ResponseEntity.ok(result);
    }
}