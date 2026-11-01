package com.rentora.service;

import com.rentora.domain.*;
import com.rentora.dto.*;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.exception.UnauthorizedActionException;
import com.rentora.repository.CategoryRepository;
import com.rentora.repository.ProductAvailabilityRepository;
import com.rentora.repository.ProductImageRepository;
import com.rentora.repository.ProductRepository;
import com.rentora.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductImageRepository imageRepository;
    private final ProductAvailabilityRepository availabilityRepository;
    private final UserRepository userRepository;
    private final StorageService storageService;
    private final CategoryPolicyValidator policyValidator;
    private final CategoryService categoryService;
    private final AuditService auditService;

    @Value("${rentora.marketplace.auto-approve:false}")
    private boolean autoApprove;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductImageRepository imageRepository,
            ProductAvailabilityRepository availabilityRepository,
            UserRepository userRepository,
            StorageService storageService,
            CategoryPolicyValidator policyValidator,
            CategoryService categoryService,
            AuditService auditService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.imageRepository = imageRepository;
        this.availabilityRepository = availabilityRepository;
        this.userRepository = userRepository;
        this.storageService = storageService;
        this.policyValidator = policyValidator;
        this.categoryService = categoryService;
        this.auditService = auditService;
    }

    @Transactional
    public ProductDetailDto createDraft(UUID ownerId, ProductCreateRequest request) {
        policyValidator.validateProductContent(request.getTitle(), request.getDescription(), request.getRentalTerms());

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Owner user not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Product product = new Product(
                UUID.randomUUID(),
                owner,
                category,
                request.getTitle().trim(),
                request.getDescription().trim(),
                request.getCondition(),
                request.getDailyPrice(),
                request.getDeposit(),
                request.getCurrency(),
                request.getCity().trim(),
                request.getArea() != null ? request.getArea().trim() : null,
                request.getLatitude(),
                request.getLongitude(),
                request.getRentalTerms() != null ? request.getRentalTerms().trim() : null
        );

        Product saved = productRepository.save(product);

        auditService.logAction(
                ownerId,
                "PRODUCT_CREATED",
                "Product",
                saved.getProductId(),
                "{\"title\":\"" + saved.getTitle() + "\",\"status\":\"DRAFT\"}"
        );

        return toDetailDto(saved, ownerId, false);
    }

    @Transactional
    public ProductDetailDto updateProduct(UUID productId, UUID ownerId, ProductUpdateRequest request) {
        Product product = getProductAndVerifyOwnership(productId, ownerId);

        policyValidator.validateProductContent(
                request.getTitle() != null ? request.getTitle() : product.getTitle(),
                request.getDescription() != null ? request.getDescription() : product.getDescription(),
                request.getRentalTerms() != null ? request.getRentalTerms() : product.getRentalTerms()
        );

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            product.setCategory(category);
        }

        if (request.getTitle() != null) product.setTitle(request.getTitle().trim());
        if (request.getDescription() != null) product.setDescription(request.getDescription().trim());
        if (request.getCondition() != null) product.setCondition(request.getCondition());
        if (request.getDailyPrice() != null) product.setDailyPrice(request.getDailyPrice());
        if (request.getDeposit() != null) product.setDeposit(request.getDeposit());
        if (request.getCity() != null) product.setCity(request.getCity().trim());
        if (request.getArea() != null) product.setArea(request.getArea().trim());
        if (request.getLatitude() != null) product.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) product.setLongitude(request.getLongitude());
        if (request.getRentalTerms() != null) product.setRentalTerms(request.getRentalTerms().trim());

        Product updated = productRepository.save(product);

        auditService.logAction(
                ownerId,
                "PRODUCT_UPDATED",
                "Product",
                productId,
                "{\"title\":\"" + updated.getTitle() + "\"}"
        );

        return toDetailDto(updated, ownerId, false);
    }

    @Transactional
    public ProductDetailDto submitListing(UUID productId, UUID ownerId) {
        Product product = getProductAndVerifyOwnership(productId, ownerId);

        List<ProductImage> images = imageRepository.findByProduct_ProductIdOrderByDisplayOrderAsc(productId);
        if (images.isEmpty()) {
            throw new IllegalArgumentException("Cannot submit listing without at least one product photo");
        }

        ProductStatus targetStatus = autoApprove ? ProductStatus.ACTIVE : ProductStatus.PENDING_REVIEW;
        ProductStatusMachine.validateTransition(product.getStatus(), targetStatus);

        product.setStatus(targetStatus);
        product.setRejectionReason(null);
        Product saved = productRepository.save(product);

        auditService.logAction(
                ownerId,
                "PRODUCT_SUBMITTED",
                "Product",
                productId,
                "{\"newStatus\":\"" + targetStatus.name() + "\"}"
        );

        return toDetailDto(saved, ownerId, false);
    }

    @Transactional
    public ProductDetailDto pauseListing(UUID productId, UUID ownerId) {
        Product product = getProductAndVerifyOwnership(productId, ownerId);
        ProductStatusMachine.validateTransition(product.getStatus(), ProductStatus.PAUSED);

        product.setStatus(ProductStatus.PAUSED);
        Product saved = productRepository.save(product);

        auditService.logAction(ownerId, "PRODUCT_PAUSED", "Product", productId, "{}");
        return toDetailDto(saved, ownerId, false);
    }

    @Transactional
    public ProductDetailDto resumeListing(UUID productId, UUID ownerId) {
        Product product = getProductAndVerifyOwnership(productId, ownerId);
        ProductStatusMachine.validateTransition(product.getStatus(), ProductStatus.ACTIVE);

        product.setStatus(ProductStatus.ACTIVE);
        Product saved = productRepository.save(product);

        auditService.logAction(ownerId, "PRODUCT_RESUMED", "Product", productId, "{}");
        return toDetailDto(saved, ownerId, false);
    }

    @Transactional
    public ProductImageDto addImage(UUID productId, UUID ownerId, MultipartFile file) throws IOException {
        Product product = getProductAndVerifyOwnership(productId, ownerId);

        List<ProductImage> existing = imageRepository.findByProduct_ProductIdOrderByDisplayOrderAsc(productId);
        if (existing.size() >= 8) {
            throw new IllegalArgumentException("Maximum of 8 images allowed per product listing");
        }

        StorageService.StorageResult stored = storageService.storeImage(file);

        ProductImage image = new ProductImage(
                UUID.randomUUID(),
                product,
                stored.objectKey(),
                existing.isEmpty() ? "PRIMARY" : "GALLERY",
                existing.size(),
                stored.checksum()
        );

        ProductImage saved = imageRepository.save(image);

        auditService.logAction(
                ownerId,
                "IMAGE_ADDED",
                "ProductImage",
                saved.getImageId(),
                "{\"objectKey\":\"" + saved.getObjectKey() + "\"}"
        );

        return toImageDto(saved);
    }

    @Transactional
    public void deleteImage(UUID productId, UUID ownerId, UUID imageId) {
        getProductAndVerifyOwnership(productId, ownerId);

        ProductImage img = imageRepository.findByImageIdAndProduct_ProductId(imageId, productId)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found on this product"));

        storageService.delete(img.getObjectKey());
        imageRepository.delete(img);

        auditService.logAction(ownerId, "IMAGE_DELETED", "ProductImage", imageId, "{}");
    }

    @Transactional
    public void reorderImages(UUID productId, UUID ownerId, List<UUID> imageIds) {
        getProductAndVerifyOwnership(productId, ownerId);

        List<ProductImage> images = imageRepository.findByProduct_ProductIdOrderByDisplayOrderAsc(productId);
        Map<UUID, ProductImage> map = images.stream().collect(Collectors.toMap(ProductImage::getImageId, i -> i));

        for (int i = 0; i < imageIds.size(); i++) {
            UUID id = imageIds.get(i);
            ProductImage img = map.get(id);
            if (img != null) {
                img.setDisplayOrder(i);
                img.setImageType(i == 0 ? "PRIMARY" : "GALLERY");
                imageRepository.save(img);
            }
        }
    }

    @Transactional(readOnly = true)
    public ProductDetailDto getProductDetail(UUID productId, UUID currentUserId, boolean isAdmin) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        // If product is not ACTIVE, only the owner or an admin may view it
        if (product.getStatus() != ProductStatus.ACTIVE) {
            boolean isOwner = currentUserId != null && product.getOwner().getUserId().equals(currentUserId);
            if (!isOwner && !isAdmin) {
                throw new ResourceNotFoundException("Product not found with id: " + productId);
            }
        }

        return toDetailDto(product, currentUserId, isAdmin);
    }

    @Transactional(readOnly = true)
    public List<ProductSummaryDto> getOwnerListings(UUID ownerId) {
        return productRepository.findByOwner_UserIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(p -> toSummaryDto(p, null, null))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PagedResult<ProductSummaryDto> searchProducts(ProductSearchCriteria criteria) {
        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Always restrict public search to ACTIVE listings only
            predicates.add(cb.equal(root.get("status"), ProductStatus.ACTIVE));

            // Keyword search across title, description, city, area
            if (criteria.getQ() != null && !criteria.getQ().isBlank()) {
                String pattern = "%" + criteria.getQ().trim().toLowerCase() + "%";
                Predicate titlePred = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descPred = cb.like(cb.lower(root.get("description")), pattern);
                Predicate areaPred = cb.like(cb.lower(root.get("area")), pattern);
                predicates.add(cb.or(titlePred, descPred, areaPred));
            }

            // Category filter including sub-categories
            if (criteria.getCategory() != null && !criteria.getCategory().isBlank()) {
                Set<UUID> categoryIds = categoryService.getCategoryAndDescendantIds(criteria.getCategory().trim());
                if (categoryIds.isEmpty()) {
                    predicates.add(cb.disjunction());
                } else {
                    predicates.add(root.get("category").get("categoryId").in(categoryIds));
                }
            }

            // Price bounds
            if (criteria.getMinPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("dailyPrice"), criteria.getMinPrice()));
            }
            if (criteria.getMaxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("dailyPrice"), criteria.getMaxPrice()));
            }

            // Condition filter
            if (criteria.getCondition() != null && !criteria.getCondition().isBlank()) {
                try {
                    ProductCondition cond = ProductCondition.valueOf(criteria.getCondition().trim().toUpperCase());
                    predicates.add(cb.equal(root.get("condition"), cond));
                } catch (IllegalArgumentException ignored) {
                }
            }

            // City filter
            if (criteria.getCity() != null && !criteria.getCity().isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("city")), criteria.getCity().trim().toLowerCase()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        // Determine stable sorting
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        if ("price_asc".equalsIgnoreCase(criteria.getSortBy())) {
            sort = Sort.by(Sort.Direction.ASC, "dailyPrice");
        } else if ("price_desc".equalsIgnoreCase(criteria.getSortBy())) {
            sort = Sort.by(Sort.Direction.DESC, "dailyPrice");
        } else if ("newest".equalsIgnoreCase(criteria.getSortBy())) {
            sort = Sort.by(Sort.Direction.DESC, "createdAt");
        }

        int pageNum = Math.max(0, criteria.getPage());
        int pageSize = Math.min(50, Math.max(1, criteria.getSize()));
        Pageable pageable = PageRequest.of(pageNum, pageSize, sort);

        Page<Product> page = productRepository.findAll(spec, pageable);

        // Date-availability filter: exclude products that have BLOCKED ranges overlapping requested dates
        List<Product> filtered = page.getContent();
        if (criteria.getStartDate() != null && criteria.getEndDate() != null) {
            filtered = filtered.stream()
                    .filter(p -> isProductAvailable(p.getProductId(), criteria.getStartDate(), criteria.getEndDate()))
                    .collect(Collectors.toList());
        }

        List<ProductSummaryDto> dtos = filtered.stream()
                .map(p -> toSummaryDto(p, criteria.getLat(), criteria.getLng()))
                .collect(Collectors.toList());

        return new PagedResult<>(
                dtos,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }

    private boolean isProductAvailable(UUID productId, LocalDate start, LocalDate end) {
        List<ProductAvailability> blocked = availabilityRepository.findBlockedRanges(productId, start, end);
        return blocked.isEmpty();
    }

    private Product getProductAndVerifyOwnership(UUID productId, UUID ownerId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (!product.getOwner().getUserId().equals(ownerId)) {
            // TC-03: Unauthorized owner receives 403 Forbidden without leaking product internal details
            throw new UnauthorizedActionException("You are not authorized to modify this product listing");
        }
        return product;
    }

    private ProductSummaryDto toSummaryDto(Product product, BigDecimal userLat, BigDecimal userLng) {
        ProductSummaryDto dto = new ProductSummaryDto();
        dto.setProductId(product.getProductId());
        dto.setTitle(product.getTitle());
        dto.setCategoryName(product.getCategory().getName());
        dto.setCategorySlug(product.getCategory().getSlug());
        dto.setCondition(product.getCondition());
        dto.setDailyPrice(product.getDailyPrice());
        dto.setDeposit(product.getDeposit());
        dto.setCurrency(product.getCurrency());
        dto.setCity(product.getCity());
        dto.setArea(product.getArea());
        dto.setStatus(product.getStatus());
        dto.setCreatedAt(product.getCreatedAt());

        // Approximate distance calculation using Haversine formula
        if (userLat != null && userLng != null && product.getLatitude() != null && product.getLongitude() != null) {
            double dist = calculateHaversineDistance(
                    userLat.doubleValue(), userLng.doubleValue(),
                    product.getLatitude().doubleValue(), product.getLongitude().doubleValue()
            );
            dto.setDistanceKm(Math.round(dist * 10.0) / 10.0);
        }

        List<ProductImage> images = product.getImages();
        if (images != null && !images.isEmpty()) {
            dto.setPrimaryImageUrl("/api/v1/media/" + images.get(0).getObjectKey());
        }

        return dto;
    }

    private ProductDetailDto toDetailDto(Product product, UUID currentUserId, boolean isAdmin) {
        ProductDetailDto dto = new ProductDetailDto();
        dto.setProductId(product.getProductId());
        dto.setTitle(product.getTitle());
        dto.setDescription(product.getDescription());
        dto.setCondition(product.getCondition());
        dto.setDailyPrice(product.getDailyPrice());
        dto.setDeposit(product.getDeposit());
        dto.setCurrency(product.getCurrency());
        dto.setCity(product.getCity());
        dto.setArea(product.getArea());
        dto.setRentalTerms(product.getRentalTerms());
        dto.setStatus(product.getStatus());
        dto.setRejectionReason(product.getRejectionReason());
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());

        // Location coordinates rounded to protect exact address privacy
        if (product.getLatitude() != null && product.getLongitude() != null) {
            dto.setLatitude(BigDecimal.valueOf(Math.round(product.getLatitude().doubleValue() * 1000.0) / 1000.0));
            dto.setLongitude(BigDecimal.valueOf(Math.round(product.getLongitude().doubleValue() * 1000.0) / 1000.0));
        }

        dto.setCategory(categoryService.toFlatDto(product.getCategory()));
        dto.setOwner(new OwnerSummaryDto(
                product.getOwner().getUserId(),
                product.getOwner().getName(),
                product.getOwner().getCreatedAt()
        ));

        List<ProductImage> images = imageRepository.findByProduct_ProductIdOrderByDisplayOrderAsc(product.getProductId());
        dto.setImages(images.stream().map(this::toImageDto).collect(Collectors.toList()));

        List<ProductAvailability> availability = availabilityRepository.findByProduct_ProductIdOrderByStartDateAsc(product.getProductId());
        dto.setBlockedRanges(availability.stream()
                .map(a -> new AvailabilityRangeDto(a.getAvailabilityId(), a.getStartDate(), a.getEndDate(), a.getStatus()))
                .collect(Collectors.toList()));

        return dto;
    }

    private ProductImageDto toImageDto(ProductImage img) {
        return new ProductImageDto(
                img.getImageId(),
                img.getObjectKey(),
                "/api/v1/media/" + img.getObjectKey(),
                img.getDisplayOrder(),
                img.getImageType()
        );
    }

    private double calculateHaversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth radius in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
