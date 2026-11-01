package com.rentora.controller;

import com.rentora.domain.User;
import com.rentora.dto.OrderDto;
import com.rentora.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<List<OrderDto>> getUserOrders(
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal User currentUser) {
        List<OrderDto> orders = orderService.getUserOrders(currentUser.getUserId(), status);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDto> getOrderById(
            @PathVariable UUID id,
            @AuthenticationPrincipal User currentUser) {
        OrderDto order = orderService.getOrderById(id, currentUser.getUserId());
        return ResponseEntity.ok(order);
    }
}
