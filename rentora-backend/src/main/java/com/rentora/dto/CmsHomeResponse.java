package com.rentora.dto;

import java.util.List;

public class CmsHomeResponse {
    private List<CmsBannerDto> banners;
    private List<CmsFaqDto> faqs;
    private List<CmsCityDto> cities;

    public CmsHomeResponse() {}

    public CmsHomeResponse(List<CmsBannerDto> banners, List<CmsFaqDto> faqs, List<CmsCityDto> cities) {
        this.banners = banners;
        this.faqs = faqs;
        this.cities = cities;
    }

    public List<CmsBannerDto> getBanners() { return banners; }
    public void setBanners(List<CmsBannerDto> banners) { this.banners = banners; }

    public List<CmsFaqDto> getFaqs() { return faqs; }
    public void setFaqs(List<CmsFaqDto> faqs) { this.faqs = faqs; }

    public List<CmsCityDto> getCities() { return cities; }
    public void setCities(List<CmsCityDto> cities) { this.cities = cities; }
}
