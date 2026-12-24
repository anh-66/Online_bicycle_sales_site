package com.bikemarket.dto;

import com.bikemarket.enums.SupportStatus;

public record SupportTicketUpdateRequest(SupportStatus status, String adminResponse) {}
