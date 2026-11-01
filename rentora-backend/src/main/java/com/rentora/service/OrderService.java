package com.rentora.service;

import com.rentora.domain.Booking;
import com.rentora.domain.Order;
import com.rentora.domain.OrderItem;
import com.rentora.dto.OrderDto;
import com.rentora.dto.OrderItemDto;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final BookingRepository bookingRepository;

    public OrderService(OrderRepository orderRepository, BookingRepository bookingRepository) {
        this.orderRepository = orderRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<OrderDto> getUserOrders(UUID userId, String statusFilter) {
        List<Order> orders = orderRepository.findByUser_UserIdOrderByCreatedAtDesc(userId);

        if (statusFilter != null && !statusFilter.isBlank() && !statusFilter.equalsIgnoreCase("ALL")) {
            orders = orders.stream()
                    .filter(o -> o.getStatus().equalsIgnoreCase(statusFilter))
                    .collect(Collectors.toList());
        }

        List<OrderDto> dtos = orders.stream().map(this::mapOrder).collect(Collectors.toList());

        // Backward compatibility: If no orders table entries exist yet for this user,
        // map existing bookings into individual orders so all prior rentals render seamlessly
        if (dtos.isEmpty()) {
            List<Booking> userBookings = bookingRepository.findByRenter_UserIdOrderByCreatedAtDesc(userId);
            for (Booking b : userBookings) {
                if (statusFilter != null && !statusFilter.isBlank() && !statusFilter.equalsIgnoreCase("ALL")) {
                    if (!b.getStatus().name().equalsIgnoreCase(statusFilter)) {
                        continue;
                    }
                }
                dtos.add(mapBookingToOrderDto(b));
            }
        }

        return dtos;
    }

    public OrderDto getOrderById(UUID orderId, UUID userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!order.getUser().getUserId().equals(userId)) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }

        return mapOrder(order);
    }

    private OrderDto mapOrder(Order o) {
        OrderDto dto = new OrderDto();
        dto.setOrderId(o.getOrderId());
        dto.setOrderNumber(o.getOrderNumber());
        dto.setTotalRent(o.getTotalRent());
        dto.setTotalDeposit(o.getTotalDeposit());
        dto.setTotalFee(o.getTotalFee());
        dto.setTotalTax(o.getTotalTax());
        dto.setDiscountAmount(o.getDiscountAmount());
        dto.setFinalAmount(o.getFinalAmount());
        dto.setCurrency(o.getCurrency());
        dto.setStatus(o.getStatus());
        dto.setPaymentStatus(o.getPaymentStatus());
        dto.setCreatedAt(o.getCreatedAt());

        List<OrderItemDto> itemDtos = o.getItems().stream().map(item -> {
            OrderItemDto i = new OrderItemDto();
            i.setOrderItemId(item.getOrderItemId());
            i.setBookingId(item.getBooking() != null ? item.getBooking().getBookingId() : null);
            i.setProductId(item.getProduct().getProductId());
            i.setProductTitle(item.getProduct().getTitle());
            String img = item.getProduct().getImages().isEmpty() ? null : "/api/v1/media/" + item.getProduct().getImages().get(0).getObjectKey();
            i.setPrimaryImageUrl(img);
            i.setDailyPrice(item.getDailyPrice());
            i.setTenureDays(item.getTenureDays());
            i.setRentAmount(item.getRentAmount());
            i.setDepositAmount(item.getDepositAmount());
            return i;
        }).collect(Collectors.toList());

        dto.setItems(itemDtos);
        return dto;
    }

    private OrderDto mapBookingToOrderDto(Booking b) {
        OrderDto dto = new OrderDto();
        dto.setOrderId(b.getBookingId());
        dto.setOrderNumber("ORD-" + b.getBookingId().toString().substring(0, 8).toUpperCase());
        dto.setTotalRent(b.getRentalAmount());
        dto.setTotalDeposit(b.getDeposit());
        dto.setTotalFee(b.getPlatformFee());
        dto.setTotalTax(b.getTax());
        dto.setDiscountAmount(BigDecimal.ZERO);
        dto.setFinalAmount(b.getTotal());
        dto.setCurrency(b.getCurrency());
        dto.setStatus(b.getStatus().name());
        dto.setPaymentStatus(b.getStatus().name().equals("CONFIRMED") ? "PAID" : "PENDING");
        dto.setCreatedAt(b.getCreatedAt());

        int days = (int) ChronoUnit.DAYS.between(b.getStartDate(), b.getEndDate()) + 1;

        OrderItemDto item = new OrderItemDto();
        item.setOrderItemId(UUID.randomUUID());
        item.setBookingId(b.getBookingId());
        item.setProductId(b.getProduct().getProductId());
        item.setProductTitle(b.getProduct().getTitle());
        String img = b.getProduct().getImages().isEmpty() ? null : "/api/v1/media/" + b.getProduct().getImages().get(0).getObjectKey();
        item.setPrimaryImageUrl(img);
        item.setDailyPrice(b.getProduct().getDailyPrice());
        item.setTenureDays(days);
        item.setRentAmount(b.getRentalAmount());
        item.setDepositAmount(b.getDeposit());

        dto.setItems(List.of(item));
        return dto;
    }
}
