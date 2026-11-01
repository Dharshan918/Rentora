package com.rentora.dto;

import java.time.LocalDate;
import java.util.UUID;

public class AvailabilityRangeDto {
    private UUID availabilityId;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;

    public AvailabilityRangeDto() {
    }

    public AvailabilityRangeDto(UUID availabilityId, LocalDate startDate, LocalDate endDate, String status) {
        this.availabilityId = availabilityId;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
    }

    public UUID getAvailabilityId() {
        return availabilityId;
    }

    public void setAvailabilityId(UUID availabilityId) {
        this.availabilityId = availabilityId;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
