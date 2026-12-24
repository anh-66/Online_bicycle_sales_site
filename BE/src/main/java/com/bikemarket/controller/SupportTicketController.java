package com.bikemarket.controller;

import com.bikemarket.dto.ApiResponse;
import com.bikemarket.dto.SupportTicketDTO;
import com.bikemarket.dto.SupportTicketRequest;
import com.bikemarket.dto.SupportTicketUpdateRequest;
import com.bikemarket.service.SupportTicketService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/support")
public class SupportTicketController {
    private final SupportTicketService supportTicketService;

    public SupportTicketController(SupportTicketService supportTicketService) {
        this.supportTicketService = supportTicketService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SupportTicketDTO>> create(
            @RequestParam Long requesterId,
            @RequestBody SupportTicketRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.ok(supportTicketService.create(requesterId, request), "Đã gửi yêu cầu hỗ trợ"));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<SupportTicketDTO>>> listForUser(@RequestParam Long requesterId) {
        return ResponseEntity.ok(ApiResponse.ok(
                supportTicketService.listForUser(requesterId), "Lấy danh sách hỗ trợ thành công"));
    }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<List<SupportTicketDTO>>> listForAdmin() {
        return ResponseEntity.ok(ApiResponse.ok(
                supportTicketService.listForAdmin(), "Lấy danh sách hỗ trợ thành công"));
    }

    @GetMapping("/{ticketId}")
    public ResponseEntity<ApiResponse<SupportTicketDTO>> detail(@PathVariable Long ticketId) {
        return ResponseEntity.ok(ApiResponse.ok(
                supportTicketService.getDetail(ticketId), "Lấy chi tiết hỗ trợ thành công"));
    }

    @PatchMapping("/admin/{ticketId}")
    public ResponseEntity<ApiResponse<SupportTicketDTO>> update(
            @PathVariable Long ticketId,
            @RequestBody SupportTicketUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                supportTicketService.update(ticketId, request), "Cập nhật yêu cầu hỗ trợ thành công"));
    }
}
