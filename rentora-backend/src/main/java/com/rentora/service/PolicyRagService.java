package com.rentora.service;

import com.rentora.domain.PolicyChunk;
import com.rentora.dto.PolicyRagRequest;
import com.rentora.dto.PolicyRagResponse;
import com.rentora.repository.PolicyChunkRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PolicyRagService {

    private final PolicyChunkRepository chunkRepository;
    private final AiServiceClient aiServiceClient;

    public PolicyRagService(PolicyChunkRepository chunkRepository, AiServiceClient aiServiceClient) {
        this.chunkRepository = chunkRepository;
        this.aiServiceClient = aiServiceClient;
    }

    public PolicyRagResponse answerPolicyQuestion(PolicyRagRequest request) {
        String q = request.getQuestion() != null ? request.getQuestion().trim() : "";
        if (q.isBlank()) {
            return new PolicyRagResponse(
                    "Please provide a question regarding Rentora rental, deposit, cancellation, or damage policies.",
                    List.of(),
                    true,
                    "rentora-rag"
            );
        }

        // 1. Retrieve policy chunks from database
        List<PolicyChunk> candidateChunks;
        if (request.getCategoryHint() != null && !request.getCategoryHint().isBlank()) {
            candidateChunks = chunkRepository.findByDocument_CategoryAndDocument_IsActiveTrue(request.getCategoryHint().toUpperCase());
        } else {
            // Retrieve all active policy chunks (or by keyword)
            candidateChunks = chunkRepository.findAllByOrderByDisplayOrderAsc();
        }

        if (candidateChunks.isEmpty()) {
            return new PolicyRagResponse(
                    "No active policy documentation found.",
                    List.of(),
                    true,
                    "rentora-rag"
            );
        }

        // 2. Delegate to AI service for grounded synthesis with citations (TC-09)
        return aiServiceClient.queryPolicyRag(q, candidateChunks);
    }
}
