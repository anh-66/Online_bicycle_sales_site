package com.bikemarket.repository;

import com.bikemarket.entity.SupportTicket;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    @EntityGraph(attributePaths = "requester")
    List<SupportTicket> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = "requester")
    List<SupportTicket> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);
}
