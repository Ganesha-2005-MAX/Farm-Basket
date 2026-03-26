package com.fruitmarketplace.controller;

import com.fruitmarketplace.dto.ProductRequest;
import com.fruitmarketplace.entity.Product;
import com.fruitmarketplace.entity.User;
import com.fruitmarketplace.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer minFreshness,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String healthGoal) {
        
        List<Product> products;
        
        if (search != null && !search.isEmpty()) {
            products = productService.searchProducts(search);
        } else if (category != null && !category.isEmpty()) {
            products = productService.getProductsByCategory(category);
        } else if (minFreshness != null) {
            products = productService.getProductsByFreshness(minFreshness);
        } else if (minPrice != null && maxPrice != null) {
            products = productService.getProductsByPriceRange(minPrice, maxPrice);
        } else if (healthGoal != null && !healthGoal.isEmpty()) {
            products = productService.getHealthBasedRecommendations(healthGoal);
        } else {
            products = productService.getAllProducts();
        }
        
        return ResponseEntity.ok(products);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        Optional<Product> product = productService.getProductById(id);
        if (product.isPresent()) {
            return ResponseEntity.ok(product.get());
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Product not found");
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/seasonal")
    public ResponseEntity<List<Product>> getSeasonalProducts() {
        List<Product> products = productService.getSeasonalRecommendations();
        return ResponseEntity.ok(products);
    }

    @PostMapping
    @PreAuthorize("hasRole('VENDOR') or hasRole('ADMIN')")
    public ResponseEntity<?> createProduct(@Valid @RequestBody ProductRequest productRequest, 
                                         Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            
            Product product = new Product();
            product.setName(productRequest.getName());
            product.setPrice(productRequest.getPrice());
            product.setImage(productRequest.getImage());
            product.setCategory(productRequest.getCategory());
            product.setOrigin(productRequest.getOrigin());
            product.setHarvestDate(productRequest.getHarvestDate());
            product.setDescription(productRequest.getDescription());
            product.setHealthBenefits(productRequest.getHealthBenefits());
            product.setUsageIdeas(productRequest.getUsageIdeas());
            product.setVendorId(user.getId());
            product.setStock(productRequest.getStock());
            product.setInSeason(productRequest.getInSeason());
            product.setCalories(productRequest.getCalories());
            product.setProtein(productRequest.getProtein());
            product.setCarbs(productRequest.getCarbs());
            product.setFiber(productRequest.getFiber());
            product.setVitaminC(productRequest.getVitaminC());

            Product savedProduct = productService.createProduct(product);
            return ResponseEntity.ok(savedProduct);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to create product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('VENDOR') or hasRole('ADMIN')")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, 
                                         @Valid @RequestBody ProductRequest productRequest,
                                         Authentication authentication) {
        try {
            Optional<Product> existingProduct = productService.getProductById(id);
            if (existingProduct.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Product not found");
                return ResponseEntity.notFound().build();
            }

            User user = (User) authentication.getPrincipal();
            Product product = existingProduct.get();
            
            // Check if user owns this product (unless admin)
            if (!user.getRole().equals(User.Role.ADMIN) && !product.getVendorId().equals(user.getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "You can only update your own products");
                return ResponseEntity.badRequest().body(error);
            }

            product.setName(productRequest.getName());
            product.setPrice(productRequest.getPrice());
            product.setImage(productRequest.getImage());
            product.setCategory(productRequest.getCategory());
            product.setOrigin(productRequest.getOrigin());
            product.setHarvestDate(productRequest.getHarvestDate());
            product.setDescription(productRequest.getDescription());
            product.setHealthBenefits(productRequest.getHealthBenefits());
            product.setUsageIdeas(productRequest.getUsageIdeas());
            product.setStock(productRequest.getStock());
            product.setInSeason(productRequest.getInSeason());
            product.setCalories(productRequest.getCalories());
            product.setProtein(productRequest.getProtein());
            product.setCarbs(productRequest.getCarbs());
            product.setFiber(productRequest.getFiber());
            product.setVitaminC(productRequest.getVitaminC());

            Product updatedProduct = productService.updateProduct(product);
            return ResponseEntity.ok(updatedProduct);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to update product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('VENDOR') or hasRole('ADMIN')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id, Authentication authentication) {
        try {
            Optional<Product> existingProduct = productService.getProductById(id);
            if (existingProduct.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Product not found");
                return ResponseEntity.notFound().build();
            }

            User user = (User) authentication.getPrincipal();
            Product product = existingProduct.get();
            
            // Check if user owns this product (unless admin)
            if (!user.getRole().equals(User.Role.ADMIN) && !product.getVendorId().equals(user.getId())) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "You can only delete your own products");
                return ResponseEntity.badRequest().body(error);
            }

            productService.deleteProduct(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Product deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Failed to delete product: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<Product>> getProductsByVendor(@PathVariable Long vendorId) {
        List<Product> products = productService.getProductsByVendor(vendorId);
        return ResponseEntity.ok(products);
    }
}