package com.bikemarket.service;

import com.bikemarket.dto.SupportTicketDTO;
import com.bikemarket.dto.SupportTicketEventDTO;
import com.bikemarket.dto.SupportTicketRequest;
import com.bikemarket.dto.SupportTicketUpdateRequest;
import com.bikemarket.entity.SupportTicket;
import com.bikemarket.entity.SupportTicketEvent;
import com.bikemarket.entity.User;
import com.bikemarket.enums.NotificationType;
import com.bikemarket.repository.SupportTicketEventRepository;
import com.bikemarket.repository.SupportTicketRepository;
import com.bikemarket.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SupportTicketService {
    private final SupportTicketRepository supportTicketRepository;
    private final SupportTicketEventRepository supportTicketEventRepository;
    private final UserRepository userRepository;
    private final INotificationService notificationService;

    public SupportTicketService(
            SupportTicketRepository supportTicketRepository,
            SupportTicketEventRepository supportTicketEventRepository,
            UserRepository userRepository,
            INotificationService notificationService) {
        this.supportTicketRepository = supportTicketRepository;
        this.supportTicketEventRepository = supportTicketEventRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public SupportTicketDTO create(Long requesterId, SupportTicketRequest request) {
        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));
        if (request.category() == null || request.subject() == null || request.subject().isBlank()
                || request.description() == null || request.description().isBlank()) {
            throw new IllegalArgumentException("Danh mục, tiêu đề và nội dung không được để trống");
        }
        if (request.subject().length() > 200) {
            throw new IllegalArgumentException("Tiêu đề không được vượt quá 200 ký tự");
        }

        SupportTicket ticket = new SupportTicket();
        ticket.setRequester(requester);
        ticket.setCategory(request.category());
        ticket.setSubject(request.subject().trim());
        ticket.setDescription(request.description().trim());
        ticket.setOrderId(request.orderId());
        ticket.setAdminResponse(null);
        ticket.setAttachmentUrls(request.attachmentUrls() == null ? null :
                request.attachmentUrls().stream().filter(url -> url != null && !url.isBlank())
                        .limit(5).collect(Collectors.joining("\n")));
        ticket = supportTicketRepository.save(ticket);
        addEvent(ticket, "USER", "CREATED", "Yêu cầu hỗ trợ đã được gửi.", null, ticket.getStatus());
        return toDTO(ticket);
    }

    public List<SupportTicketDTO> listForUser(Long requesterId) {
        return supportTicketRepository.findByRequesterIdOrderByCreatedAtDesc(requesterId)
                .stream().map(this::toDTO).toList();
    }

    public List<SupportTicketDTO> listForAdmin() {
        return supportTicketRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toDTO).toList();
    }

    @Transactional
    public SupportTicketDTO update(Long ticketId, SupportTicketUpdateRequest request) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy yêu cầu hỗ trợ"));
        if (request.status() == null) {
            throw new IllegalArgumentException("Trạng thái không được để trống");
        }
        var previousStatus = ticket.getStatus();
        ticket.setStatus(request.status());
        ticket.setAdminResponse(request.adminResponse() == null ? null : request.adminResponse().trim());
        ticket = supportTicketRepository.save(ticket);

        if (ticket.getAdminResponse() != null && !ticket.getAdminResponse().isBlank()) {
            addEvent(ticket, "ADMIN", "RESPONDED", ticket.getAdminResponse(), previousStatus, ticket.getStatus());
            notificationService.createNotification(
                    ticket.getRequester().getId(),
                    NotificationType.SUPPORT_REPLY,
                    "Phản hồi hỗ trợ #" + ticket.getId(),
                    ticket.getAdminResponse(),
                    ticket.getId()
            );
        } else if (previousStatus != ticket.getStatus()) {
            addEvent(ticket, "ADMIN", "STATUS_CHANGED", null, previousStatus, ticket.getStatus());
        }
        return toDTO(ticket);
    }

    public SupportTicketDTO getDetail(Long ticketId) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy yêu cầu hỗ trợ"));
        return toDTO(ticket);
    }

    private void addEvent(SupportTicket ticket, String actorType, String action, String message,
                          com.bikemarket.enums.SupportStatus fromStatus,
                          com.bikemarket.enums.SupportStatus toStatus) {
        SupportTicketEvent event = new SupportTicketEvent();
        event.setTicket(ticket);
        event.setActorType(actorType);
        event.setAction(action);
        event.setMessage(message);
        event.setFromStatus(fromStatus);
        event.setToStatus(toStatus);
        supportTicketEventRepository.save(event);
    }

    private SupportTicketDTO toDTO(SupportTicket ticket) {
        return SupportTicketDTO.builder()
                .id(ticket.getId())
                .requesterId(ticket.getRequester().getId())
                .requesterName(ticket.getRequester().getName())
                .requesterEmail(ticket.getRequester().getEmail())
                .category(ticket.getCategory())
                .subject(ticket.getSubject())
                .description(ticket.getDescription())
                .status(ticket.getStatus())
                .adminResponse(ticket.getAdminResponse())
                .orderId(ticket.getOrderId())
                .attachmentUrls(ticket.getAttachmentUrls() == null || ticket.getAttachmentUrls().isBlank()
                        ? List.of() : List.of(ticket.getAttachmentUrls().split("\\R")))
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .history(supportTicketEventRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId())
                        .stream().map(event -> SupportTicketEventDTO.builder()
                                .id(event.getId())
                                .actorType(event.getActorType())
                                .action(event.getAction())
                                .message(event.getMessage())
                                .fromStatus(event.getFromStatus())
                                .toStatus(event.getToStatus())
                                .createdAt(event.getCreatedAt())
                                .build()).toList())
                .build();
    }
}
