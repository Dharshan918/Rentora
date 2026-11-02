package com.rentora.service;

import com.rentora.domain.CartItem;
import com.rentora.domain.Product;
import com.rentora.domain.ProductImage;
import com.rentora.domain.ProductVariant;
import com.rentora.dto.*;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.CartItemRepository;
import com.rentora.repository.ProductRepository;
import com.rentora.repository.ProductVariantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final PricingService pricingService;

    public CartService(
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            PricingService pricingService
    ) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.pricingService = pricingService;
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(UUID userId) {
        List<CartItem> items = cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId);

        List<CartItemResponse> itemResponses = new ArrayList<>();
        BigDecimal totalRent = BigDecimal.ZERO;
        BigDecimal totalDeposit = BigDecimal.ZERO;
        BigDecimal totalPlatformFee = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;
        BigDecimal totalDamageProtection = BigDecimal.ZERO;
        BigDecimal totalFinal = BigDecimal.ZERO;

        for (CartItem item : items) {
            Product product = item.getProduct();
            ProductVariant variant = null;
            if (item.getVariantId() != null) {
                variant = variantRepository.findById(item.getVariantId()).orElse(null);
            }

            PriceQuoteDto quote = pricingService.calculateQuote(
                    product,
                    item.getVariantId(),
                    item.getStartDate(),
                    item.getEndDate(),
                    item.isDamageProtection()
            );

            long days = ChronoUnit.DAYS.between(item.getStartDate(), item.getEndDate());
            if (days < 1) days = 1;

            ProductSummaryDto productSummary = toSummaryDto(product);
            ProductVariantDto variantDto = variant != null ? toVariantDto(variant) : null;

            itemResponses.add(new CartItemResponse(
                    item.getCartItemId(),
                    productSummary,
                    variantDto,
                    item.getStartDate(),
                    item.getEndDate(),
                    days,
                    item.isDamageProtection(),
                    quote
            ));

            totalRent = totalRent.add(quote.rentalAmount());
            totalDeposit = totalDeposit.add(quote.deposit());
            totalPlatformFee = totalPlatformFee.add(quote.platformFee());
            totalTax = totalTax.add(quote.tax());
            totalDamageProtection = totalDamageProtection.add(quote.damageProtectionFee() != null ? quote.damageProtectionFee() : BigDecimal.ZERO);
            totalFinal = totalFinal.add(quote.total());
        }

        // Payable now = Total final amount
        return new CartResponse(
                itemResponses,
                totalRent,
                totalDeposit,
                totalPlatformFee,
                totalTax,
                totalDamageProtection,
                totalFinal,
                totalFinal,
                "INR"
        );
    }

    @Transactional
    public CartItemResponse addItem(UUID userId, AddCartItemRequest request) {
        if (!request.getEndDate().isAfter(request.getStartDate())) {
            throw new BadRequestException("End date must be after start date");
        }

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        CartItem item = new CartItem(
                userId,
                product,
                request.getVariantId(),
                request.getStartDate(),
                request.getEndDate(),
                request.isDamageProtection()
        );
        cartItemRepository.save(item);

        ProductVariant variant = null;
        if (item.getVariantId() != null) {
            variant = variantRepository.findById(item.getVariantId()).orElse(null);
        }

        PriceQuoteDto quote = pricingService.calculateQuote(
                product,
                item.getVariantId(),
                item.getStartDate(),
                item.getEndDate(),
                item.isDamageProtection()
        );

        long days = ChronoUnit.DAYS.between(item.getStartDate(), item.getEndDate());

        return new CartItemResponse(
                item.getCartItemId(),
                toSummaryDto(product),
                variant != null ? toVariantDto(variant) : null,
                item.getStartDate(),
                item.getEndDate(),
                days,
                item.isDamageProtection(),
                quote
        );
    }

    @Transactional
    public CartItemResponse updateItem(UUID userId, UUID cartItemId, UpdateCartItemRequest request) {
        CartItem item = cartItemRepository.findByCartItemIdAndUserId(cartItemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (request.getStartDate() != null && request.getEndDate() != null) {
            if (!request.getEndDate().isAfter(request.getStartDate())) {
                throw new BadRequestException("End date must be after start date");
            }
            item.setStartDate(request.getStartDate());
            item.setEndDate(request.getEndDate());
        }
        if (request.getDamageProtection() != null) {
            item.setDamageProtection(request.getDamageProtection());
        }
        if (request.getVariantId() != null) {
            item.setVariantId(request.getVariantId());
        }

        cartItemRepository.save(item);

        Product product = item.getProduct();
        ProductVariant variant = null;
        if (item.getVariantId() != null) {
            variant = variantRepository.findById(item.getVariantId()).orElse(null);
        }

        PriceQuoteDto quote = pricingService.calculateQuote(
                product,
                item.getVariantId(),
                item.getStartDate(),
                item.getEndDate(),
                item.isDamageProtection()
        );

        long days = ChronoUnit.DAYS.between(item.getStartDate(), item.getEndDate());

        return new CartItemResponse(
                item.getCartItemId(),
                toSummaryDto(product),
                variant != null ? toVariantDto(variant) : null,
                item.getStartDate(),
                item.getEndDate(),
                days,
                item.isDamageProtection(),
                quote
        );
    }

    @Transactional
    public void removeItem(UUID userId, UUID cartItemId) {
        CartItem item = cartItemRepository.findByCartItemIdAndUserId(cartItemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
        cartItemRepository.delete(item);
    }

    @Transactional
    public void clearCart(UUID userId) {
        cartItemRepository.deleteByUserId(userId);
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

    private ProductVariantDto toVariantDto(ProductVariant v) {
        return new ProductVariantDto(
                v.getVariantId(),
                v.getProduct().getProductId(),
                v.getVariantName(),
                v.getDailyPrice(),
                v.getDeposit(),
                v.getDescription(),
                v.getDisplayOrder()
        );
    }
}
