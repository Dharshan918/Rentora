package com.rentora.service;

import com.rentora.domain.CmsBanner;
import com.rentora.domain.CmsCity;
import com.rentora.domain.CmsFaq;
import com.rentora.dto.*;
import com.rentora.repository.CmsBannerRepository;
import com.rentora.repository.CmsCityRepository;
import com.rentora.repository.CmsFaqRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CmsService {

    private final CmsBannerRepository bannerRepository;
    private final CmsFaqRepository faqRepository;
    private final CmsCityRepository cityRepository;

    public CmsService(
            CmsBannerRepository bannerRepository,
            CmsFaqRepository faqRepository,
            CmsCityRepository cityRepository) {
        this.bannerRepository = bannerRepository;
        this.faqRepository = faqRepository;
        this.cityRepository = cityRepository;
    }

    public CmsHomeResponse getHomeCms() {
        List<CmsBannerDto> banners = bannerRepository.findByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::mapBanner)
                .collect(Collectors.toList());

        List<CmsFaqDto> faqs = faqRepository.findByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::mapFaq)
                .collect(Collectors.toList());

        List<CmsCityDto> cities = cityRepository.findByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::mapCity)
                .collect(Collectors.toList());

        return new CmsHomeResponse(banners, faqs, cities);
    }

    public List<CmsCityDto> getActiveCities() {
        return cityRepository.findByIsActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::mapCity)
                .collect(Collectors.toList());
    }

    public LocationResolveResponse resolveLocation(String pincode, Double lat, Double lng) {
        if (pincode != null && !pincode.isBlank()) {
            Optional<CmsCity> cityOpt = cityRepository.findByPincode(pincode.trim());
            if (cityOpt.isPresent()) {
                CmsCity c = cityOpt.get();
                return new LocationResolveResponse(c.getName(), c.getSlug(), c.getPincode(), c.getState(), true);
            }
            // Prefix matching for Indian postal circles
            if (pincode.startsWith("560")) {
                return new LocationResolveResponse("Bengaluru", "bengaluru", pincode, "Karnataka", true);
            } else if (pincode.startsWith("400")) {
                return new LocationResolveResponse("Mumbai", "mumbai", pincode, "Maharashtra", true);
            } else if (pincode.startsWith("110")) {
                return new LocationResolveResponse("Delhi NCR", "delhi-ncr", pincode, "Delhi", true);
            } else if (pincode.startsWith("500")) {
                return new LocationResolveResponse("Hyderabad", "hyderabad", pincode, "Telangana", true);
            } else if (pincode.startsWith("411")) {
                return new LocationResolveResponse("Pune", "pune", pincode, "Maharashtra", true);
            } else if (pincode.startsWith("600")) {
                return new LocationResolveResponse("Chennai", "chennai", pincode, "Tamil Nadu", true);
            }
            return new LocationResolveResponse("Other City", "other", pincode, "India", false);
        }

        // Coordinates resolution (heuristic bounding boxes for major metros)
        if (lat != null && lng != null) {
            if (lat >= 12.8 && lat <= 13.2 && lng >= 77.4 && lng <= 77.8) {
                return new LocationResolveResponse("Bengaluru", "bengaluru", "560038", "Karnataka", true);
            } else if (lat >= 18.8 && lat <= 19.3 && lng >= 72.7 && lng <= 73.1) {
                return new LocationResolveResponse("Mumbai", "mumbai", "400001", "Maharashtra", true);
            } else if (lat >= 28.4 && lat <= 28.9 && lng >= 76.9 && lng <= 77.4) {
                return new LocationResolveResponse("Delhi NCR", "delhi-ncr", "110001", "Delhi", true);
            }
        }

        // Default to primary serviceable city
        return new LocationResolveResponse("Bengaluru", "bengaluru", "560038", "Karnataka", true);
    }

    private CmsBannerDto mapBanner(CmsBanner b) {
        return new CmsBannerDto(
                b.getBannerId(), b.getTitle(), b.getSubtitle(), b.getBadgeText(),
                b.getImageUrl(), b.getBgGradient(), b.getCtaText(), b.getCtaLink(),
                b.getPromoCode(), b.getDisplayOrder()
        );
    }

    private CmsFaqDto mapFaq(CmsFaq f) {
        return new CmsFaqDto(
                f.getFaqId(), f.getQuestion(), f.getAnswer(), f.getCategory(), f.getDisplayOrder()
        );
    }

    private CmsCityDto mapCity(CmsCity c) {
        return new CmsCityDto(
                c.getCityId(), c.getName(), c.getSlug(), c.getPincode(), c.getState(), c.getDisplayOrder()
        );
    }
}
