package com.bikemarket.dto;

public record PasswordResetOtpRequest(String email, String code, String newPassword) {
}
