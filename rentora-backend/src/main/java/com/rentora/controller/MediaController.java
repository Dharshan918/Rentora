package com.rentora.controller;

import com.rentora.service.StorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/v1/media")
@Tag(name = "Media", description = "Endpoints for public image delivery")
public class MediaController {

    private final StorageService storageService;

    public MediaController(StorageService storageService) {
        this.storageService = storageService;
    }

    @GetMapping("/{objectKey}")
    @Operation(summary = "Get stored product image bytes")
    public ResponseEntity<byte[]> getImage(@PathVariable("objectKey") String objectKey) {
        try {
            byte[] bytes = storageService.load(objectKey);
            MediaType mediaType = MediaType.IMAGE_JPEG;
            if (objectKey.endsWith(".png")) {
                mediaType = MediaType.IMAGE_PNG;
            } else if (objectKey.endsWith(".webp")) {
                mediaType = MediaType.parseMediaType("image/webp");
            }

            return ResponseEntity.ok()
                    .cacheControl(CacheControl.maxAge(7, TimeUnit.DAYS).cachePublic())
                    .contentType(mediaType)
                    .body(bytes);
        } catch (IOException | IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
