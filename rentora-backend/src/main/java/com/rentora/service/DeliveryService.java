package com.rentora.service;

import com.rentora.domain.Product;
import com.rentora.domain.ProductDeliveryOption;
import com.rentora.dto.DeliveryOptionDto;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.ProductDeliveryOptionRepository;
import com.rentora.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class DeliveryService {

    private final ProductDeliveryOptionRepository deliveryOptionRepository;
    private final ProductRepository productRepository;

    public DeliveryService(ProductDeliveryOptionRepository deliveryOptionRepository, ProductRepository productRepository) {
        this.deliveryOptionRepository = deliveryOptionRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public DeliveryOptionDto getDeliveryOptions(UUID productId) {
        return deliveryOptionRepository.findByProduct_ProductId(productId)
                .map(opt -> new DeliveryOptionDto(
                        opt.getDeliveryOptionId(),
                        opt.getProduct().getProductId(),
                        opt.getDeliveryAvailable(),
                        opt.getDeliveryFee(),
                        opt.getMaxRadiusKm(),
                        opt.getSameDayCutoffHour()
                ))
                .orElseGet(() -> new DeliveryOptionDto(
                        null,
                        productId,
                        false,
                        BigDecimal.ZERO,
                        15,
                        14
                ));
    }

    @Transactional
    public DeliveryOptionDto setDeliveryOptions(UUID productId, DeliveryOptionDto dto) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        ProductDeliveryOption opt = deliveryOptionRepository.findByProduct_ProductId(productId)
                .orElseGet(() -> new ProductDeliveryOption(product, dto.deliveryAvailable(), dto.deliveryFee(), dto.maxRadiusKm(), dto.sameDayCutoffHour()));

        opt.setDeliveryAvailable(Boolean.TRUE.equals(dto.deliveryAvailable()));
        opt.setDeliveryFee(dto.deliveryFee() != null ? dto.deliveryFee() : BigDecimal.ZERO);
        opt.setMaxRadiusKm(dto.maxRadiusKm() != null ? dto.maxRadiusKm() : 15);
        opt.setSameDayCutoffHour(dto.sameDayCutoffHour() != null ? dto.sameDayCutoffHour() : 14);

        ProductDeliveryOption saved = deliveryOptionRepository.save(opt);
        return new DeliveryOptionDto(
                saved.getDeliveryOptionId(),
                productId,
                saved.getDeliveryAvailable(),
                saved.getDeliveryFee(),
                saved.getMaxRadiusKm(),
                saved.getSameDayCutoffHour()
        );
    }
}
