package com.rentora.dto;

import java.time.Instant;
import java.util.UUID;

public class OwnerSummaryDto {
    private UUID ownerId;
    private String name;
    private Instant memberSince;

    public OwnerSummaryDto() {
    }

    public OwnerSummaryDto(UUID ownerId, String name, Instant memberSince) {
        this.ownerId = ownerId;
        this.name = name;
        this.memberSince = memberSince;
    }

    public UUID getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(UUID ownerId) {
        this.ownerId = ownerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Instant getMemberSince() {
        return memberSince;
    }

    public void setMemberSince(Instant memberSince) {
        this.memberSince = memberSince;
    }
}
