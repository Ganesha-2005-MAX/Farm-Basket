package com.fruitmarketplace.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ProductRequest {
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
    private LocalDate harvestDate;

    @NotBlank
    private String description;

    private List<String> healthBenefits;
    private List<String> usageIdeas;

    @NotNull
    private Integer stock;

    private Boolean inSeason = true;

    // Nutritional values
    private Integer calories;
    private BigDecimal protein;
    private BigDecimal carbs;
    private BigDecimal fiber;
    private BigDecimal vitaminC;

    // Constructors
    public ProductRequest() {}

    // Getters and Setters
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

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public Boolean getInSeason() {
        return inSeason;
    }

    public void setInSeason(Boolean inSeason) {
        this.inSeason = inSeason;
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
}