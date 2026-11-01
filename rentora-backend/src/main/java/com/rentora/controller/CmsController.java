package com.rentora.controller;

import com.rentora.dto.CmsCityDto;
import com.rentora.dto.CmsHomeResponse;
import com.rentora.service.CmsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cms")
public class CmsController {

    private final CmsService cmsService;

    public CmsController(CmsService cmsService) {
        this.cmsService = cmsService;
    }

    @GetMapping("/home")
    public ResponseEntity<CmsHomeResponse> getHomeCms() {
        return ResponseEntity.ok(cmsService.getHomeCms());
    }

    @GetMapping("/cities")
    public ResponseEntity<List<CmsCityDto>> getCities() {
        return ResponseEntity.ok(cmsService.getActiveCities());
    }
}
