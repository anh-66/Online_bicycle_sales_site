package com.bikemarket.controller;

import com.bikemarket.dto.ApiResponse;
import com.bikemarket.dto.PlatformFeeRequest;
import com.bikemarket.dto.PlatformFeeResponse;
import com.bikemarket.service.PlatformFeeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/platform-fee")
public class AdminPlatformFeeController {
    private final PlatformFeeService platformFeeService;

    public AdminPlatformFeeController(PlatformFeeService platformFeeService) {
        this.platformFeeService = platformFeeService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PlatformFeeResponse>> getPlatformFee() {
        return ResponseEntity.ok(ApiResponse.ok(
                platformFeeService.getCurrentSetting(),
                "Đã tải phí sàn"
        ));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<PlatformFeeResponse>> updatePlatformFee(
            @RequestBody PlatformFeeRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                platformFeeService.updateRate(request == null ? null : request.getCommissionRate()),
                "Đã cập nhật phí sàn và gửi thông báo đến seller"
        ));
    }
}
