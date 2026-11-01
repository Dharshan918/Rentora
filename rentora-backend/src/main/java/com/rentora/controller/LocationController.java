package com.rentora.controller;

import com.rentora.dto.CmsCityDto;
import com.rentora.dto.LocationResolveResponse;
import com.rentora.service.CmsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/locations")
public class LocationController {

    private final CmsService cmsService;

    public LocationController(CmsService cmsService) {
        this.cmsService = cmsService;
    }

    @GetMapping("/resolve")
    public ResponseEntity<LocationResolveResponse> resolveLocation(
            @RequestParam(required = false) String pincode,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {
        LocationResolveResponse res = cmsService.resolveLocation(pincode, lat, lng);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/cities")
    public ResponseEntity<List<CmsCityDto>> getCities() {
        return ResponseEntity.ok(cmsService.getActiveCities());
    }
}
