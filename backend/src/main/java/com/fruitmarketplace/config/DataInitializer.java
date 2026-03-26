package com.fruitmarketplace.config;

import com.fruitmarketplace.entity.Product;
import com.fruitmarketplace.entity.User;
import com.fruitmarketplace.service.ProductService;
import com.fruitmarketplace.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserService userService;

    @Autowired
    private ProductService productService;

    @Override
    public void run(String... args) throws Exception {
        // Create demo users
        if (!userService.existsByEmail("john@example.com")) {
            User customer = userService.createUser("john_doe", "john@example.com", "+1234567890", "password123", User.Role.CUSTOMER);
            customer.setLocation("San Francisco, CA");
            userService.updateUser(customer);
        }

        if (!userService.existsByEmail("vendor@example.com")) {
            User vendor = userService.createUser("fruit_vendor", "vendor@example.com", "+1234567891", "password123", User.Role.VENDOR);
            vendor.setLocation("California Farm");
            userService.updateUser(vendor);
        }

        // Create demo products
        if (productService.getAllProducts().isEmpty()) {
            // Get vendor ID
            User vendor = userService.findByEmail("vendor@example.com").orElse(null);
            if (vendor != null) {
                Long vendorId = vendor.getId();

                // Fresh Strawberries
                Product strawberries = new Product();
                strawberries.setName("Fresh Strawberries");
                strawberries.setPrice(new BigDecimal("4.99"));
                strawberries.setImage("https://images.pexels.com/photos/89778/strawberries-frisch-ripe-sweet-89778.jpeg?auto=compress&cs=tinysrgb&w=600");
                strawberries.setCategory("Berries");
                strawberries.setOrigin("California Farm");
                strawberries.setHarvestDate(LocalDate.now().minusDays(1));
                strawberries.setDescription("Sweet, juicy strawberries picked at peak ripeness");
                strawberries.setHealthBenefits(Arrays.asList("High in Vitamin C", "Rich in antioxidants", "Supports immune system"));
                strawberries.setUsageIdeas(Arrays.asList("Perfect for smoothies", "Great in desserts", "Healthy snacking"));
                strawberries.setVendorId(vendorId);
                strawberries.setStock(50);
                strawberries.setInSeason(true);
                strawberries.setCalories(32);
                strawberries.setProtein(new BigDecimal("0.7"));
                strawberries.setCarbs(new BigDecimal("7.7"));
                strawberries.setFiber(new BigDecimal("2.0"));
                strawberries.setVitaminC(new BigDecimal("58.8"));
                productService.createProduct(strawberries);

                // Organic Apples
                Product apples = new Product();
                apples.setName("Organic Apples");
                apples.setPrice(new BigDecimal("3.49"));
                apples.setImage("https://images.pexels.com/photos/1510392/pexels-photo-1510392.jpeg?auto=compress&cs=tinysrgb&w=600");
                apples.setCategory("Tree Fruits");
                apples.setOrigin("Washington Orchards");
                apples.setHarvestDate(LocalDate.now().minusDays(5));
                apples.setDescription("Crisp, organic apples with natural sweetness");
                apples.setHealthBenefits(Arrays.asList("Rich in fiber", "Heart healthy", "Helps with digestion"));
                apples.setUsageIdeas(Arrays.asList("Baking and cooking", "Fresh eating", "Apple sauce"));
                apples.setVendorId(vendorId);
                apples.setStock(75);
                apples.setInSeason(true);
                apples.setCalories(52);
                apples.setProtein(new BigDecimal("0.3"));
                apples.setCarbs(new BigDecimal("13.8"));
                apples.setFiber(new BigDecimal("2.4"));
                apples.setVitaminC(new BigDecimal("4.6"));
                productService.createProduct(apples);

                // Tropical Mangoes
                Product mangoes = new Product();
                mangoes.setName("Tropical Mangoes");
                mangoes.setPrice(new BigDecimal("2.99"));
                mangoes.setImage("https://images.pexels.com/photos/918327/pexels-photo-918327.jpeg?auto=compress&cs=tinysrgb&w=600");
                mangoes.setCategory("Tropical");
                mangoes.setOrigin("Florida Groves");
                mangoes.setHarvestDate(LocalDate.now().minusDays(3));
                mangoes.setDescription("Sweet, tropical mangoes bursting with flavor");
                mangoes.setHealthBenefits(Arrays.asList("High in Vitamin A", "Boosts immunity", "Supports eye health"));
                mangoes.setUsageIdeas(Arrays.asList("Tropical smoothies", "Fresh salads", "Dessert topping"));
                mangoes.setVendorId(vendorId);
                mangoes.setStock(30);
                mangoes.setInSeason(true);
                mangoes.setCalories(60);
                mangoes.setProtein(new BigDecimal("0.8"));
                mangoes.setCarbs(new BigDecimal("15.0"));
                mangoes.setFiber(new BigDecimal("1.6"));
                mangoes.setVitaminC(new BigDecimal("36.4"));
                productService.createProduct(mangoes);

                // Fresh Blueberries
                Product blueberries = new Product();
                blueberries.setName("Fresh Blueberries");
                blueberries.setPrice(new BigDecimal("5.99"));
                blueberries.setImage("https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=600");
                blueberries.setCategory("Berries");
                blueberries.setOrigin("Maine Farms");
                blueberries.setHarvestDate(LocalDate.now());
                blueberries.setDescription("Antioxidant-rich blueberries, perfect for health-conscious consumers");
                blueberries.setHealthBenefits(Arrays.asList("Superfood antioxidants", "Brain health", "Anti-inflammatory"));
                blueberries.setUsageIdeas(Arrays.asList("Breakfast bowls", "Baking", "Healthy snacking"));
                blueberries.setVendorId(vendorId);
                blueberries.setStock(40);
                blueberries.setInSeason(true);
                blueberries.setCalories(57);
                blueberries.setProtein(new BigDecimal("0.7"));
                blueberries.setCarbs(new BigDecimal("14.5"));
                blueberries.setFiber(new BigDecimal("2.4"));
                blueberries.setVitaminC(new BigDecimal("9.7"));
                productService.createProduct(blueberries);
            }
        }
    }
}