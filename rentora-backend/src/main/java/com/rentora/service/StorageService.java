package com.rentora.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;

@Service
public class StorageService {

    private static final Logger log = LoggerFactory.getLogger(StorageService.class);

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final Path storageDirectory;

    public StorageService(@Value("${rentora.storage.local-dir:uploads/images}") String localDir) {
        this.storageDirectory = Paths.get(localDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.storageDirectory);
        } catch (IOException e) {
            log.error("Could not create storage directory: {}", this.storageDirectory, e);
        }
    }

    public StorageResult storeImage(MultipartFile file) throws IOException {
        validateFile(file);

        byte[] rawBytes = file.getBytes();
        validateMagicBytes(rawBytes);

        String checksum = calculateChecksum(rawBytes);

        // Sanitize and strip EXIF by re-encoding clean image
        String extension = getFileExtension(file.getOriginalFilename());
        byte[] cleanBytes = sanitizeImage(rawBytes, extension);

        String objectKey = "img-" + UUID.randomUUID() + "." + extension;
        Path targetPath = this.storageDirectory.resolve(objectKey).normalize();

        Files.write(targetPath, cleanBytes);
        log.info("Stored image {} ({} bytes, checksum: {})", objectKey, cleanBytes.length, checksum);

        return new StorageResult(objectKey, checksum, file.getContentType());
    }

    public byte[] load(String objectKey) throws IOException {
        Path filePath = this.storageDirectory.resolve(objectKey).normalize();
        if (!filePath.startsWith(this.storageDirectory) || !Files.exists(filePath)) {
            throw new IllegalArgumentException("Image not found: " + objectKey);
        }
        return Files.readAllBytes(filePath);
    }

    public void delete(String objectKey) {
        try {
            Path filePath = this.storageDirectory.resolve(objectKey).normalize();
            if (filePath.startsWith(this.storageDirectory)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException e) {
            log.warn("Could not delete image file: {}", objectKey, e);
        }
    }

    public void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File must not be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds maximum limit of 5 MB");
        }

        String mimeType = file.getContentType();
        if (mimeType == null || !ALLOWED_MIME_TYPES.contains(mimeType.toLowerCase())) {
            throw new IllegalArgumentException("Invalid file type: " + mimeType + ". Allowed: JPEG, PNG, WEBP");
        }

        String extension = getFileExtension(file.getOriginalFilename());
        if (!ALLOWED_EXTENSIONS.contains(extension.toLowerCase())) {
            throw new IllegalArgumentException("Invalid file extension: " + extension + ". Allowed: .jpg, .jpeg, .png, .webp");
        }
    }

    public void validateMagicBytes(byte[] bytes) {
        if (bytes == null || bytes.length < 12) {
            throw new IllegalArgumentException("File header is too short to be a valid image");
        }

        boolean isJpeg = (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF;
        boolean isPng = (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47;
        boolean isRiff = bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F';
        boolean isWebp = isRiff && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';

        if (!isJpeg && !isPng && !isWebp) {
            throw new IllegalArgumentException("Disguised file rejected: content does not match image signature bytes");
        }
    }

    private byte[] sanitizeImage(byte[] rawBytes, String format) {
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(rawBytes));
            if (image != null) {
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                String writeFormat = "webp".equalsIgnoreCase(format) ? "png" : format;
                ImageIO.write(image, writeFormat, baos);
                return baos.toByteArray();
            }
        } catch (Exception e) {
            log.debug("Image re-encoding skipped, storing verified raw bytes: {}", e.getMessage());
        }
        return rawBytes;
    }

    private String calculateChecksum(byte[] bytes) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(bytes);
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            return UUID.randomUUID().toString().replace("-", "");
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "jpg";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }

    public record StorageResult(String objectKey, String checksum, String contentType) {}
}
