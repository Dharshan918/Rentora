package com.rentora.dto;

import java.util.UUID;

public class ProductImageDto {
    private UUID imageId;
    private String objectKey;
    private String url;
    private int displayOrder;
    private String imageType;

    public ProductImageDto() {
    }

    public ProductImageDto(UUID imageId, String objectKey, String url, int displayOrder, String imageType) {
        this.imageId = imageId;
        this.objectKey = objectKey;
        this.url = url;
        this.displayOrder = displayOrder;
        this.imageType = imageType;
    }

    public UUID getImageId() {
        return imageId;
    }

    public void setImageId(UUID imageId) {
        this.imageId = imageId;
    }

    public String getObjectKey() {
        return objectKey;
    }

    public void setObjectKey(String objectKey) {
        this.objectKey = objectKey;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }

    public String getImageType() {
        return imageType;
    }

    public void setImageType(String imageType) {
        this.imageType = imageType;
    }
}
