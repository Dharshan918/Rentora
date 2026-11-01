package com.rentora.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import static org.junit.jupiter.api.Assertions.*;

public class ImageValidatorTest {

    private final StorageService storageService = new StorageService("uploads/test_images");

    @Test
    @DisplayName("Valid JPEG and PNG magic bytes pass validation")
    public void testValidMagicBytes() {
        byte[] jpegBytes = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0, 0, 0, 0, 0, 0, 0, 0};
        byte[] pngBytes = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};

        assertDoesNotThrow(() -> storageService.validateMagicBytes(jpegBytes));
        assertDoesNotThrow(() -> storageService.validateMagicBytes(pngBytes));
    }

    @Test
    @DisplayName("Disguised text or binary file fails magic byte validation")
    public void testDisguisedFileFails() {
        byte[] fakeBytes = "MZ\0\0This is an executable or text file disguised as jpg".getBytes();
        assertThrows(IllegalArgumentException.class, () -> storageService.validateMagicBytes(fakeBytes));
    }

    @Test
    @DisplayName("File exceeding 5MB is rejected")
    public void testOversizedFileRejected() {
        byte[] hugeContent = new byte[6 * 1024 * 1024]; // 6MB
        MockMultipartFile file = new MockMultipartFile("file", "large.jpg", "image/jpeg", hugeContent);

        assertThrows(IllegalArgumentException.class, () -> storageService.validateFile(file));
    }
}
