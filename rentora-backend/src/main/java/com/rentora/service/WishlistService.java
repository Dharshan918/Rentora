package com.rentora.service;

import com.rentora.domain.Product;
import com.rentora.domain.ProductImage;
import com.rentora.domain.WishlistItem;
import com.rentora.dto.ProductSummaryDto;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.ProductRepository;
import com.rentora.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;

    public WishlistService(WishlistItemRepository wishlistItemRepository, ProductRepository productRepository) {
        this.wishlistItemRepository = wishlistItemRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductSummaryDto> getUserWishlist(UUID userId) {
        List<WishlistItem> items = wishlistItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return items.stream()
                .map(item -> toSummaryDto(item.getProduct()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Set<UUID> getUserWishlistProductIds(UUID userId) {
        List<WishlistItem> items = wishlistItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return items.stream()
                .map(item -> item.getProduct().getProductId())
                .collect(Collectors.toSet());
    }

    @Transactional
    public boolean addToWishlist(UUID userId, UUID productId) {
        if (wishlistItemRepository.existsByUserIdAndProduct_ProductId(userId, productId)) {
            return false;
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        WishlistItem item = new WishlistItem(userId, product);
        wishlistItemRepository.save(item);
        return true;
    }

    @Transactional
    public boolean removeFromWishlist(UUID userId, UUID productId) {
        if (!wishlistItemRepository.existsByUserIdAndProduct_ProductId(userId, productId)) {
            return false;
        }
        wishlistItemRepository.deleteByUserIdAndProduct_ProductId(userId, productId);
        return true;
    }

    @Transactional(readOnly = true)
    public boolean isWishlisted(UUID userId, UUID productId) {
        return wishlistItemRepository.existsByUserIdAndProduct_ProductId(userId, productId);
    }

    private ProductSummaryDto toSummaryDto(Product p) {
        ProductSummaryDto dto = new ProductSummaryDto();
        dto.setProductId(p.getProductId());
        dto.setTitle(p.getTitle());
        if (p.getCategory() != null) {
            dto.setCategoryName(p.getCategory().getName());
            dto.setCategorySlug(p.getCategory().getSlug());
        }
        dto.setCondition(p.getCondition());
        dto.setDailyPrice(p.getDailyPrice());
        dto.setDeposit(p.getDeposit());
        dto.setCurrency(p.getCurrency());
        dto.setCity(p.getCity());
        dto.setArea(p.getArea());
        dto.setStatus(p.getStatus());
        dto.setCreatedAt(p.getCreatedAt());

        if (p.getImages() != null && !p.getImages().isEmpty()) {
            dto.setPrimaryImageUrl(p.getImages().stream()
                    .min(Comparator.comparingInt(ProductImage::getDisplayOrder))
                    .map(ProductImage::getObjectKey)
                    .orElse(null));
        }
        return dto;
    }
}
