package com.bikemarket.dto;

public record RegistrationOtpRequest(
        String name,
        String email,
        String phone,
        String password,
        String code) {
    public BuyerRegisterRequest toBuyerRegisterRequest() {
        return new BuyerRegisterRequest(name, email, phone, password);
    }
}
