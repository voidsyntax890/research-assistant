package com.research.assistant.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.research.assistant.entity.ResearchHistory;

public interface ResearchHistoryRepository
        extends JpaRepository<ResearchHistory, UUID> {

    List<ResearchHistory> findAllByOrderByCreatedAtDesc();
}