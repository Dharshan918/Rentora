package com.rentora.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@Tag(name = "Administration", description = "Privileged administrator operations")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    @GetMapping("/reports")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Get system reports queue (Admin role required)")
    public ResponseEntity<Map<String, Object>> getAdminReports() {
        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "reports", Collections.emptyList(),
                "totalCount", 0
        ));
    }
}
