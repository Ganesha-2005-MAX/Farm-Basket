package com.fruitmarketplace.service;

import com.fruitmarketplace.entity.Order;
import com.fruitmarketplace.entity.OrderItem;
import com.fruitmarketplace.entity.Product;
import com.fruitmarketplace.repository.OrderRepository;
import com.fruitmarketplace.repository.OrderItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductService productService;

    @Autowired
    private CartService cartService;

    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId);
    }

    public Optional<Order> getOrderById(Long orderId) {
        return orderRepository.findById(orderId);
    }

    @Transactional
    public Order createOrder(Long userId, List<OrderItemRequest> items, String deliveryAddress) {
        BigDecimal totalPrice = BigDecimal.ZERO;
        
        // Calculate total price
        for (OrderItemRequest item : items) {
            Optional<Product> product = productService.getProductById(item.getProductId());
            if (product.isEmpty()) {
                throw new RuntimeException("Product not found: " + item.getProductId());
            }
            
            BigDecimal itemTotal = product.get().getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            totalPrice = totalPrice.add(itemTotal);
        }

        // Create order
        Order order = new Order(userId, totalPrice, deliveryAddress);
        order = orderRepository.save(order);

        // Create order items
        for (OrderItemRequest item : items) {
            Optional<Product> product = productService.getProductById(item.getProductId());
            if (product.isPresent()) {
                OrderItem orderItem = new OrderItem(order, item.getProductId(), 
                                                  item.getQuantity(), product.get().getPrice());
                orderItemRepository.save(orderItem);
            }
        }

        // Clear cart after successful order
        cartService.clearCart(userId);

        return order;
    }

    public Order updateOrderStatus(Long orderId, Order.OrderStatus status) {
        Optional<Order> order = orderRepository.findById(orderId);
        if (order.isEmpty()) {
            throw new RuntimeException("Order not found");
        }

        Order orderEntity = order.get();
        orderEntity.setStatus(status);
        return orderRepository.save(orderEntity);
    }

    public List<Order> getOrdersByStatus(Order.OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    public static class OrderItemRequest {
        private Long productId;
        private Integer quantity;

        // Constructors
        public OrderItemRequest() {}

        public OrderItemRequest(Long productId, Integer quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }

        // Getters and Setters
        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }
    }
}