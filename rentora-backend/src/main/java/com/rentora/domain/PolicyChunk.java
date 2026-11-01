package com.rentora.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "policy_chunks")
public class PolicyChunk {

    @Id
    @Column(name = "chunk_id", updatable = false, nullable = false)
    private UUID chunkId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id", nullable = false)
    private PolicyDocument document;

    @Column(name = "section_title", nullable = false, length = 255)
    private String sectionTitle;

    @Column(name = "chunk_text", columnDefinition = "TEXT", nullable = false)
    private String chunkText;

    @Column(name = "citation_reference", nullable = false, length = 100)
    private String citationReference;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public PolicyChunk() {
    }

    @PrePersist
    protected void onCreate() {
        if (this.chunkId == null) {
            this.chunkId = UUID.randomUUID();
        }
        this.createdAt = Instant.now();
    }

    public UUID getChunkId() {
        return chunkId;
    }

    public void setChunkId(UUID chunkId) {
        this.chunkId = chunkId;
    }

    public PolicyDocument getDocument() {
        return document;
    }

    public void setDocument(PolicyDocument document) {
        this.document = document;
    }

    public String getSectionTitle() {
        return sectionTitle;
    }

    public void setSectionTitle(String sectionTitle) {
        this.sectionTitle = sectionTitle;
    }

    public String getChunkText() {
        return chunkText;
    }

    public void setChunkText(String chunkText) {
        this.chunkText = chunkText;
    }

    public String getCitationReference() {
        return citationReference;
    }

    public void setCitationReference(String citationReference) {
        this.citationReference = citationReference;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
