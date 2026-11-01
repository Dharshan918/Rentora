package com.rentora.service;

import com.rentora.domain.Product;
import com.rentora.domain.ProductAvailability;
import com.rentora.dto.AvailabilityRangeDto;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.exception.UnauthorizedActionException;
import com.rentora.repository.ProductAvailabilityRepository;
import com.rentora.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ProductAvailabilityService {

    private final ProductRepository productRepository;
    private final ProductAvailabilityRepository availabilityRepository;
    private final AuditService auditService;

    public ProductAvailabilityService(
            ProductRepository productRepository,
            ProductAvailabilityRepository availabilityRepository,
            AuditService auditService) {
        this.productRepository = productRepository;
        this.availabilityRepository = availabilityRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<AvailabilityRangeDto> getBlockedRanges(UUID productId, LocalDate from, LocalDate to) {
        LocalDate start = from != null ? from : LocalDate.now();
        LocalDate end = to != null ? to : start.plusMonths(6);

        return availabilityRepository.findBlockedRanges(productId, start, end)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<AvailabilityRangeDto> setBlockedRanges(UUID productId, UUID ownerId, List<AvailabilityRangeDto> ranges) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (!product.getOwner().getUserId().equals(ownerId)) {
            throw new UnauthorizedActionException("You are not authorized to modify availability for this product");
        }

        // Validate date ranges
        for (AvailabilityRangeDto r : ranges) {
            if (r.getStartDate().isAfter(r.getEndDate())) {
                throw new IllegalArgumentException("Start date cannot be after end date");
            }
        }

        availabilityRepository.deleteByProduct_ProductId(productId);

        List<ProductAvailability> newBlocks = ranges.stream()
                .map(r -> new ProductAvailability(
                        UUID.randomUUID(),
                        product,
                        r.getStartDate(),
                        r.getEndDate(),
                        r.getStatus() != null ? r.getStatus() : "BLOCKED"
                ))
                .collect(Collectors.toList());

        List<ProductAvailability> saved = availabilityRepository.saveAll(newBlocks);

        auditService.logAction(
                ownerId,
                "PRODUCT_AVAILABILITY_UPDATED",
                "Product",
                productId,
                "{\"blockCount\":" + saved.size() + "}"
        );

        return saved.stream().map(this::toDto).collect(Collectors.toList());
    }

    public AvailabilityRangeDto toDto(ProductAvailability availability) {
        return new AvailabilityRangeDto(
                availability.getAvailabilityId(),
                availability.getStartDate(),
                availability.getEndDate(),
                availability.getStatus()
        );
    }
}
