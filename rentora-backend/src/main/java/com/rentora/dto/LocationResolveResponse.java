package com.rentora.dto;

public class LocationResolveResponse {
    private String city;
    private String slug;
    private String pincode;
    private String state;
    private boolean serviceable;

    public LocationResolveResponse() {}

    public LocationResolveResponse(String city, String slug, String pincode, String state, boolean serviceable) {
        this.city = city;
        this.slug = slug;
        this.pincode = pincode;
        this.state = state;
        this.serviceable = serviceable;
    }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public boolean isServiceable() { return serviceable; }
    public void setServiceable(boolean serviceable) { this.serviceable = serviceable; }
}
