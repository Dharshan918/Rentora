package com.rentora.dto;

import java.time.LocalDate;
import java.util.UUID;

public class UpdateCartItemRequest {
    private LocalDate startDate;
    private LocalDate endDate;
    private Boolean damageProtection;
    private UUID variantId;

    public UpdateCartItemRequest() {}

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public Boolean getDamageProtection() { return damageProtection; }
    public void setDamageProtection(Boolean damageProtection) { this.damageProtection = damageProtection; }

    public UUID getVariantId() { return variantId; }
    public void setVariantId(UUID variantId) { this.variantId = variantId; }
}
