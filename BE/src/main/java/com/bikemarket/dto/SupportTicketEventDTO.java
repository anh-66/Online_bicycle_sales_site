package com.bikemarket.dto;

import com.bikemarket.enums.SupportStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SupportTicketEventDTO {
    private Long id;
    private String actorType;
    private String action;
    private String message;
    private SupportStatus fromStatus;
    private SupportStatus toStatus;
    private LocalDateTime createdAt;
}
