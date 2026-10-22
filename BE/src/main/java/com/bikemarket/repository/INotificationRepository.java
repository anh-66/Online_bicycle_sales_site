package com.bikemarket.repository;

import com.bikemarket.entity.Notification;
import com.bikemarket.enums.NotificationType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface INotificationRepository extends JpaRepository<Notification, Long> {
    @EntityGraph(attributePaths = "user")
    List<Notification> findByUserIdOrderByCreatedAtDesc(long userId);

    @EntityGraph(attributePaths = "user")
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId AND n.isRead = false ORDER BY n.createdAt DESC")
    List<Notification> findUnreadNotificationsByUserId(@Param("userId") long userId);

    @EntityGraph(attributePaths = "user")
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId AND n.type = :type ORDER BY n.createdAt DESC")
    List<Notification> findNotificationsByUserAndType(@Param("userId") long userId, @Param("type") NotificationType type);

    @Query("SELECT COUNT(n) FROM Notification n WHERE n.user.id = :userId AND n.isRead = false")
    long countUnreadNotificationsByUserId(@Param("userId") long userId);

    @Override
    @EntityGraph(attributePaths = "user")
    Optional<Notification> findById(Long id);

    void deleteByUserIdAndId(long userId, long notificationId);
}
