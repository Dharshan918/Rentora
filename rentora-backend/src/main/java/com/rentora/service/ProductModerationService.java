package com.rentora.service;

import com.rentora.domain.Product;
import com.rentora.domain.ProductStatus;
import com.rentora.domain.ProductStatusMachine;
import com.rentora.dto.PagedResult;
import com.rentora.dto.ProductDetailDto;
import com.rentora.dto.ProductSummaryDto;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ProductModerationService {

    private final ProductRepository productRepository;
    private final ProductService productService;
    private final AuditService auditService;

    public ProductModerationService(
            ProductRepository productRepository,
            ProductService productService,
            AuditService auditService) {
        this.productRepository = productRepository;
        this.productService = productService;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public PagedResult<ProductSummaryDto> getPendingListings(Pageable pageable) {
        Page<Product> page = productRepository.findByStatus(ProductStatus.PENDING_REVIEW, pageable);

        var items = page.getContent().stream()
                .map(p -> {
                    ProductSummaryDto dto = new ProductSummaryDto();
                    dto.setProductId(p.getProductId());
                    dto.setTitle(p.getTitle());
                    dto.setCategoryName(p.getCategory().getName());
                    dto.setCategorySlug(p.getCategory().getSlug());
                    dto.setCondition(p.getCondition());
                    dto.setDailyPrice(p.getDailyPrice());
                    dto.setDeposit(p.getDeposit());
                    dto.setCurrency(p.getCurrency());
                    dto.setCity(p.getCity());
                    dto.setArea(p.getArea());
                    dto.setStatus(p.getStatus());
                    dto.setCreatedAt(p.getCreatedAt());
                    if (p.getImages() != null && !p.getImages().isEmpty()) {
                        dto.setPrimaryImageUrl("/api/v1/media/" + p.getImages().get(0).getObjectKey());
                    }
                    return dto;
                })
                .collect(Collectors.toList());

        return new PagedResult<>(
                items,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }

    @Transactional
    public ProductDetailDto approveListing(UUID productId, UUID adminId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        ProductStatusMachine.validateTransition(product.getStatus(), ProductStatus.ACTIVE);

        product.setStatus(ProductStatus.ACTIVE);
        product.setRejectionReason(null);
        Product saved = productRepository.save(product);

        auditService.logAction(
                adminId,
                "PRODUCT_APPROVED",
                "Product",
                productId,
                "{\"approvedBy\":\"ADMIN\"}"
        );

        return productService.getProductDetail(saved.getProductId(), adminId, true);
    }

    @Transactional
    public ProductDetailDto rejectListing(UUID productId, UUID adminId, String reason) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (reason == null || reason.trim().isBlank()) {
            throw new IllegalArgumentException("A rejection reason is required for moderation audit");
        }

        ProductStatusMachine.validateTransition(product.getStatus(), ProductStatus.REJECTED);

        product.setStatus(ProductStatus.REJECTED);
        product.setRejectionReason(reason.trim());
        Product saved = productRepository.save(product);

        auditService.logAction(
                adminId,
                "PRODUCT_REJECTED",
                "Product",
                productId,
                "{\"reason\":\"" + reason.trim() + "\"}"
        );

        return productService.getProductDetail(saved.getProductId(), adminId, true);
    }
}
