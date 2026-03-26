package com.fruitmarketplace.repository;

import com.fruitmarketplace.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByVendorId(Long vendorId);
    List<Product> findByCategory(String category);
    List<Product> findByInSeasonTrue();
    
    @Query("SELECT p FROM Product p WHERE p.freshnessScore >= :minFreshness")
    List<Product> findByFreshnessScoreGreaterThanEqual(@Param("minFreshness") Integer minFreshness);
    
    @Query("SELECT p FROM Product p WHERE p.price BETWEEN :minPrice AND :maxPrice")
    List<Product> findByPriceBetween(@Param("minPrice") BigDecimal minPrice, @Param("maxPrice") BigDecimal maxPrice);
    
    @Query("SELECT p FROM Product p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Product> findByNameContainingIgnoreCase(@Param("name") String name);
    
    @Query("SELECT p FROM Product p WHERE p.inSeason = true ORDER BY p.freshnessScore DESC")
    List<Product> findSeasonalProductsOrderByFreshness();
}