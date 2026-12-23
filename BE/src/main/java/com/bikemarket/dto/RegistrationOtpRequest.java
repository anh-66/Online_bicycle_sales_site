package com.bikemarket.dto;

import com.bikemarket.enums.Role;

public record RegistrationOtpRequest(
        String name,
        String email,
        String phone,
        String password,
        Role role,
        String code) {
    public BuyerRegisterRequest toBuyerRegisterRequest() {
        return new BuyerRegisterRequest(name, email, phone, password, role);
    }
}
