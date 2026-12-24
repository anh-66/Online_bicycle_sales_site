package com.bikemarket.dto;

import com.bikemarket.enums.SupportCategory;
import com.bikemarket.enums.SupportStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class SupportTicketDTO {
    private Long id;
    private Long requesterId;
    private String requesterName;
    private String requesterEmail;
    private SupportCategory category;
    private String subject;
    private String description;
    private SupportStatus status;
    private String adminResponse;
    private Long orderId;
    private List<String> attachmentUrls;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<SupportTicketEventDTO> history;
}
