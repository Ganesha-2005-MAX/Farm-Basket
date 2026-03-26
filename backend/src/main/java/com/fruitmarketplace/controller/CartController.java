package com.fruitmarketplace.controller;

import com.fruitmarketplace.dto.CartRequest;
import com.fruitmarketplace.entity.Cart;
import com.fruitmarketplace.entity.Product;
import com.fruitmarketplace.entity.User;
import com.fruitmarketplace.service.CartService;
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
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<?> getCart(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            List<Cart> cartItems = cartService.getCartByUserId(user.getId());
            
            // Enrich cart items with product details
            List<Map<String, Object>> enrichedCart = cartItems.stream().map(cartItem -> {
                Map<String, Object> item = new HashMap<>();
                item.put("id", cartItem.getId());
                item.put("quantity", cartItem.getQuantity());
                item.put("createdAt", cartItem.getCreatedAt());
                
                Optional<Product> product = productService.getProductById(cartItem.getProductId());
                if (product.isPresent()) {
                    item.put("product", product.get());
                }
                
                return item;
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(enrichedCart);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to get cart: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@Valid @RequestBody CartRequest cartRequest, 
                                     Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            Cart cartItem = cartService.addToCart(user.getId(), cartRequest.getProductId(), cartRequest.getQuantity());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Item added to cart successfully");
            response.put("cartItem", cartItem);
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCartItem(@PathVariable Long id, 
                                          @RequestBody Map<String, Integer> request,
                                          Authentication authentication) {
        try {
            Integer quantity = request.get("quantity");
            if (quantity == null || quantity < 1) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Quantity must be at least 1");
                return ResponseEntity.badRequest().body(error);
            }

            Cart updatedCart = cartService.updateCartItem(id, quantity);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Cart item updated successfully");
            response.put("cartItem", updatedCart);
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeFromCart(@PathVariable Long id, Authentication authentication) {
        try {
            cartService.removeFromCart(id);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Item removed from cart successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to remove item from cart: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearCart(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            cartService.clearCart(user.getId());
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Cart cleared successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to clear cart: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}