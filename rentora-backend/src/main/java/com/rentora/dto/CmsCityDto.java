package com.rentora.dto;

import java.util.UUID;

public class CmsCityDto {
    private UUID cityId;
    private String name;
    private String slug;
    private String pincode;
    private String state;
    private int displayOrder;

    public CmsCityDto() {}

    public CmsCityDto(UUID cityId, String name, String slug, String pincode, String state, int displayOrder) {
        this.cityId = cityId;
        this.name = name;
        this.slug = slug;
        this.pincode = pincode;
        this.state = state;
        this.displayOrder = displayOrder;
    }

    public UUID getCityId() { return cityId; }
    public void setCityId(UUID cityId) { this.cityId = cityId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
}
