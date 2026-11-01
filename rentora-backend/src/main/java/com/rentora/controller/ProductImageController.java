package com.rentora.controller;

import com.rentora.dto.ProductImageDto;
import com.rentora.security.UserPrincipal;
import com.rentora.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products/{productId}/images")
@Tag(name = "Product Images", description = "Endpoints for managing listing photos")
@PreAuthorize("isAuthenticated()")
@SecurityRequirement(name = "bearerAuth")
public class ProductImageController {

    private final ProductService productService;

    public ProductImageController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload image to listing (max 5 MB, max 8 images per product)")
    public ResponseEntity<ProductImageDto> addImage(
            @PathVariable("productId") UUID productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.addImage(productId, principal.getUserId(), file));
    }

    @DeleteMapping("/{imageId}")
    @Operation(summary = "Delete an image from listing (Owner only)")
    public ResponseEntity<Void> deleteImage(
            @PathVariable("productId") UUID productId,
            @PathVariable("imageId") UUID imageId,
            @AuthenticationPrincipal UserPrincipal principal) {
        productService.deleteImage(productId, principal.getUserId(), imageId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/order")
    @Operation(summary = "Reorder images for listing (first is PRIMARY)")
    public ResponseEntity<Void> reorderImages(
            @PathVariable("productId") UUID productId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody List<UUID> imageIds) {
        productService.reorderImages(productId, principal.getUserId(), imageIds);
        return ResponseEntity.ok().build();
    }
}
