package com.fruitmarketplace.controller;

import com.fruitmarketplace.dto.OrderRequest;
import com.fruitmarketplace.entity.Order;
import com.fruitmarketplace.entity.OrderItem;
import com.fruitmarketplace.entity.Product;
import com.fruitmarketplace.entity.User;
import com.fruitmarketplace.service.OrderService;
import com.fruitmarketplace.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<?> getUserOrders(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            List<Order> orders = orderService.getOrdersByUserId(user.getId());
            
            // Enrich orders with product details
            List<Map<String, Object>> enrichedOrders = orders.stream().map(order -> {
                Map<String, Object> orderMap = new HashMap<>();
                orderMap.put("id", order.getId());
                orderMap.put("totalPrice", order.getTotalPrice());
                orderMap.put("status", order.getStatus());
                orderMap.put("deliveryAddress", order.getDeliveryAddress());
                orderMap.put("orderDate", order.getOrderDate());
                orderMap.put("deliveryDate", order.getDeliveryDate());
                
                // Enrich order items with product details
                List<Map<String, Object>> enrichedItems = order.getOrderItems().stream().map(item -> {
                    Map<String, Object> itemMap = new HashMap<>();
                    itemMap.put("id", item.getId());
                    itemMap.put("quantity", item.getQuantity());
                    itemMap.put("price", item.getPrice());
                    
                    Optional<Product> product = productService.getProductById(item.getProductId());
                    if (product.isPresent()) {
                        itemMap.put("product", product.get());
                    }
                    
                    return itemMap;
                }).collect(Collectors.toList());
                
                orderMap.put("items", enrichedItems);
                return orderMap;
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(enrichedOrders);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to get orders: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(@PathVariable Long id, Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            Optional<Order> order = orderService.getOrderById(id);
            
            if (order.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Order not found");
                return ResponseEntity.notFound().build();
            }

            // Check if user owns this order
            if (!order.get().getUserId().equals(user.getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "You can only view your own orders");
                return ResponseEntity.badRequest().body(error);
            }

            // Enrich order with product details
            Order orderEntity = order.get();
            Map<String, Object> orderMap = new HashMap<>();
            orderMap.put("id", orderEntity.getId());
            orderMap.put("totalPrice", orderEntity.getTotalPrice());
            orderMap.put("status", orderEntity.getStatus());
            orderMap.put("deliveryAddress", orderEntity.getDeliveryAddress());
            orderMap.put("orderDate", orderEntity.getOrderDate());
            orderMap.put("deliveryDate", orderEntity.getDeliveryDate());
            
            // Enrich order items with product details
            List<Map<String, Object>> enrichedItems = orderEntity.getOrderItems().stream().map(item -> {
                Map<String, Object> itemMap = new HashMap<>();
                itemMap.put("id", item.getId());
                itemMap.put("quantity", item.getQuantity());
                itemMap.put("price", item.getPrice());
                
                Optional<Product> product = productService.getProductById(item.getProductId());
                if (product.isPresent()) {
                    itemMap.put("product", product.get());
                }
                
                return itemMap;
            }).collect(Collectors.toList());
            
            orderMap.put("items", enrichedItems);
            
            return ResponseEntity.ok(orderMap);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to get order: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@Valid @RequestBody OrderRequest orderRequest, 
                                       Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            
            // Convert OrderRequest items to OrderService items
            List<OrderService.OrderItemRequest> items = orderRequest.getItems().stream()
                    .map(item -> new OrderService.OrderItemRequest(item.getProductId(), item.getQuantity()))
                    .collect(Collectors.toList());
            
            Order order = orderService.createOrder(user.getId(), items, orderRequest.getDeliveryAddress());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order created successfully");
            response.put("order", order);
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, 
                                             @RequestBody Map<String, String> request,
                                             Authentication authentication) {
        try {
            String statusStr = request.get("status");
            if (statusStr == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Status is required");
                return ResponseEntity.badRequest().body(error);
            }

            Order.OrderStatus status;
            try {
                status = Order.OrderStatus.valueOf(statusStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Invalid status value");
                return ResponseEntity.badRequest().body(error);
            }

            Order updatedOrder = orderService.updateOrderStatus(id, status);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Order status updated successfully");
            response.put("order", updatedOrder);
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}