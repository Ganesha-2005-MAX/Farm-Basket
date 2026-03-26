package com.fruitmarketplace.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Entity
@Table(name = "products")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = false)
    private BigDecimal price;

    private String image;

    @NotBlank
    private String category;

    @NotBlank
    private String origin;

    @NotNull
    @Column(name = "harvest_date")
    private LocalDate harvestDate;

    @Column(name = "freshness_score")
    private Integer freshnessScore;

    @NotBlank
    private String description;

    @ElementCollection
    @CollectionTable(name = "product_health_benefits", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "benefit")
    private List<String> healthBenefits;

    @ElementCollection
    @CollectionTable(name = "product_usage_ideas", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "idea")
    private List<String> usageIdeas;

    @NotNull
    @Column(name = "vendor_id")
    private Long vendorId;

    @Column(name = "in_season")
    private Boolean inSeason = true;

    @NotNull
    private Integer stock;

    // Nutritional values
    private Integer calories;
    private BigDecimal protein;
    private BigDecimal carbs;
    private BigDecimal fiber;
    private BigDecimal vitaminC;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Constructors
    public Product() {}

    public Product(String name, BigDecimal price, String category, String origin, 
                   LocalDate harvestDate, String description, Long vendorId, Integer stock) {
        this.name = name;
        this.price = price;
        this.category = category;
        this.origin = origin;
        this.harvestDate = harvestDate;
        this.description = description;
        this.vendorId = vendorId;
        this.stock = stock;
        this.freshnessScore = calculateFreshnessScore();
    }

    // Calculate freshness score based on harvest date
    public Integer calculateFreshnessScore() {
        if (harvestDate == null) return 0;
        
        long daysSinceHarvest = ChronoUnit.DAYS.between(harvestDate, LocalDate.now());
        int freshness = (int) Math.max(0, 100 - (daysSinceHarvest * 10));
        return Math.min(100, freshness);
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getOrigin() {
        return origin;
    }

    public void setOrigin(String origin) {
        this.origin = origin;
    }

    public LocalDate getHarvestDate() {
        return harvestDate;
    }

    public void setHarvestDate(LocalDate harvestDate) {
        this.harvestDate = harvestDate;
        this.freshnessScore = calculateFreshnessScore();
    }

    public Integer getFreshnessScore() {
        return freshnessScore != null ? freshnessScore : calculateFreshnessScore();
    }

    public void setFreshnessScore(Integer freshnessScore) {
        this.freshnessScore = freshnessScore;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<String> getHealthBenefits() {
        return healthBenefits;
    }

    public void setHealthBenefits(List<String> healthBenefits) {
        this.healthBenefits = healthBenefits;
    }

    public List<String> getUsageIdeas() {
        return usageIdeas;
    }

    public void setUsageIdeas(List<String> usageIdeas) {
        this.usageIdeas = usageIdeas;
    }

    public Long getVendorId() {
        return vendorId;
    }

    public void setVendorId(Long vendorId) {
        this.vendorId = vendorId;
    }

    public Boolean getInSeason() {
        return inSeason;
    }

    public void setInSeason(Boolean inSeason) {
        this.inSeason = inSeason;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public Integer getCalories() {
        return calories;
    }

    public void setCalories(Integer calories) {
        this.calories = calories;
    }

    public BigDecimal getProtein() {
        return protein;
    }

    public void setProtein(BigDecimal protein) {
        this.protein = protein;
    }

    public BigDecimal getCarbs() {
        return carbs;
    }

    public void setCarbs(BigDecimal carbs) {
        this.carbs = carbs;
    }

    public BigDecimal getFiber() {
        return fiber;
    }

    public void setFiber(BigDecimal fiber) {
        this.fiber = fiber;
    }

    public BigDecimal getVitaminC() {
        return vitaminC;
    }

    public void setVitaminC(BigDecimal vitaminC) {
        this.vitaminC = vitaminC;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
        this.freshnessScore = calculateFreshnessScore();
    }
}