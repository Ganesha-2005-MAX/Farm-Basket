package com.fruitmarketplace.service;

import com.fruitmarketplace.entity.Cart;
import com.fruitmarketplace.entity.Product;
import com.fruitmarketplace.repository.CartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductService productService;

    public List<Cart> getCartByUserId(Long userId) {
        return cartRepository.findByUserId(userId);
    }

    public Cart addToCart(Long userId, Long productId, Integer quantity) {
        // Check if product exists
        Optional<Product> product = productService.getProductById(productId);
        if (product.isEmpty()) {
            throw new RuntimeException("Product not found");
        }

        // Check if item already exists in cart
        Optional<Cart> existingCart = cartRepository.findByUserIdAndProductId(userId, productId);
        
        if (existingCart.isPresent()) {
            // Update quantity
            Cart cart = existingCart.get();
            cart.setQuantity(cart.getQuantity() + quantity);
            return cartRepository.save(cart);
        } else {
            // Create new cart item
            Cart cart = new Cart(userId, productId, quantity);
            return cartRepository.save(cart);
        }
    }

    public Cart updateCartItem(Long cartId, Integer quantity) {
        Optional<Cart> cart = cartRepository.findById(cartId);
        if (cart.isEmpty()) {
            throw new RuntimeException("Cart item not found");
        }

        Cart cartItem = cart.get();
        cartItem.setQuantity(quantity);
        return cartRepository.save(cartItem);
    }

    public void removeFromCart(Long cartId) {
        cartRepository.deleteById(cartId);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
    }

    @Transactional
    public void removeProductFromCart(Long userId, Long productId) {
        cartRepository.deleteByUserIdAndProductId(userId, productId);
    }
}