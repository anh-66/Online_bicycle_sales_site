package com.bikemarket.dto;

import com.bikemarket.enums.SupportCategory;

public record SupportTicketRequest(
        SupportCategory category,
        String subject,
        String description,
        Long orderId,
        java.util.List<String> attachmentUrls
) {}
