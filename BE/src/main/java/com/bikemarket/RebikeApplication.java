package com.bikemarket;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

import com.bikemarket.config.DemoAccountProperties;
import com.bikemarket.entity.Brand;
import com.bikemarket.entity.Category;
import com.bikemarket.repository.IBrandRepository;
import com.bikemarket.repository.ICategoryRepository;

import java.util.List;

@SpringBootApplication
@EnableConfigurationProperties(DemoAccountProperties.class)
public class RebikeApplication {

  public static void main(String[] args) {
    SpringApplication.run(RebikeApplication.class, args);
  }

  @Bean
  CommandLineRunner initializeCatalog(IBrandRepository brandRepository,
                                      ICategoryRepository categoryRepository) {
    return args -> {
      if (brandRepository.count() == 0) {
        brandRepository.saveAll(List.of(
            brand("Pinarello"),
            brand("Specialized"),
            brand("Trek"),
            brand("Giant"),
            brand("Colnago"),
            brand("Orbea"),
            brand("Cannondale"),
            brand("Bianchi"),
            brand("Cervélo"),
            brand("Scott")
        ));
      }

      if (categoryRepository.count() == 0) {
        categoryRepository.saveAll(List.of(
            category("Road"),
            category("MTB"),
            category("Gravel"),
            category("E-Bike"),
            category("Race Pro")
        ));
      }
    };
  }

  private static Brand brand(String name) {
    Brand brand = new Brand();
    brand.setName(name);
    return brand;
  }

  private static Category category(String name) {
    Category category = new Category();
    category.setName(name);
    return category;
  }
}
