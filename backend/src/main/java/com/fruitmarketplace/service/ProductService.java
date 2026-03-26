package com.fruitmarketplace.service;

import com.fruitmarketplace.entity.Product;
import com.fruitmarketplace.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public Product createProduct(Product product) {
        product.setFreshnessScore(product.calculateFreshnessScore());
        return productRepository.save(product);
    }

    public Product updateProduct(Product product) {
        product.setFreshnessScore(product.calculateFreshnessScore());
        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public List<Product> getProductsByVendor(Long vendorId) {
        return productRepository.findByVendorId(vendorId);
    }

    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategory(category);
    }

    public List<Product> getSeasonalProducts() {
        return productRepository.findSeasonalProductsOrderByFreshness();
    }

    public List<Product> getProductsByFreshness(Integer minFreshness) {
        return productRepository.findByFreshnessScoreGreaterThanEqual(minFreshness);
    }

    public List<Product> getProductsByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return productRepository.findByPriceBetween(minPrice, maxPrice);
    }

    public List<Product> searchProducts(String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }

    // Smart recommendation based on season
    public List<Product> getSeasonalRecommendations() {
        Month currentMonth = LocalDate.now().getMonth();
        List<Product> seasonalProducts = getSeasonalProducts();
        
        // Filter based on current season
        return seasonalProducts.stream()
                .filter(product -> isInSeason(product, currentMonth))
                .limit(10)
                .collect(Collectors.toList());
    }

    // Health-based recommendations
    public List<Product> getHealthBasedRecommendations(String healthGoal) {
        List<Product> allProducts = getAllProducts();
        
        return allProducts.stream()
                .filter(product -> {
                    if (product.getHealthBenefits() == null) return false;
                    
                    switch (healthGoal.toLowerCase()) {
                        case "immunity":
                            return product.getHealthBenefits().stream()
                                    .anyMatch(benefit -> benefit.toLowerCase().contains("vitamin c") || 
                                             benefit.toLowerCase().contains("immune") ||
                                             benefit.toLowerCase().contains("antioxidant"));
                        case "weight_loss":
                            return product.getCalories() != null && product.getCalories() < 60;
                        case "energy":
                            return product.getHealthBenefits().stream()
                                    .anyMatch(benefit -> benefit.toLowerCase().contains("energy") ||
                                             benefit.toLowerCase().contains("iron"));
                        default:
                            return true;
                    }
                })
                .limit(5)
                .collect(Collectors.toList());
    }

    private boolean isInSeason(Product product, Month currentMonth) {
        // Simple seasonal logic - can be enhanced
        String category = product.getCategory().toLowerCase();
        
        switch (currentMonth) {
            case DECEMBER:
            case JANUARY:
            case FEBRUARY:
                return category.contains("citrus") || category.contains("apple");
            case MARCH:
            case APRIL:
            case MAY:
                return category.contains("berries") || category.contains("stone");
            case JUNE:
            case JULY:
            case AUGUST:
                return category.contains("berries") || category.contains("tropical");
            case SEPTEMBER:
            case OCTOBER:
            case NOVEMBER:
                return category.contains("apple") || category.contains("pear");
            default:
                return true;
        }
    }
}