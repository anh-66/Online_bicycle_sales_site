package com.bikemarket.controller;

import com.bikemarket.dto.ApiResponse;
import com.bikemarket.dto.BannerRequest;
import com.bikemarket.entity.Banner;
import com.bikemarket.service.BannerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BannerController {
    private final BannerService bannerService;

    public BannerController(BannerService bannerService) {
        this.bannerService = bannerService;
    }

    @GetMapping("/banners")
    public ResponseEntity<ApiResponse<List<Banner>>> getActiveBanners() {
        return ResponseEntity.ok(ApiResponse.ok(bannerService.getActiveBanners(), "Đã tải banner"));
    }

    @GetMapping("/admin/banners")
    public ResponseEntity<ApiResponse<List<Banner>>> getAllBanners() {
        return ResponseEntity.ok(ApiResponse.ok(bannerService.getAllBanners(), "Đã tải danh sách banner"));
    }

    @PostMapping("/admin/banners")
    public ResponseEntity<ApiResponse<Banner>> createBanner(@RequestBody BannerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(
                bannerService.createBanner(request), "Đã tạo banner"));
    }

    @PutMapping("/admin/banners/{id}")
    public ResponseEntity<ApiResponse<Banner>> updateBanner(
            @PathVariable Long id,
            @RequestBody BannerRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(bannerService.updateBanner(id, request), "Đã cập nhật banner"));
    }

    @DeleteMapping("/admin/banners/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBanner(@PathVariable Long id) {
        bannerService.deleteBanner(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Đã xóa banner"));
    }
}
