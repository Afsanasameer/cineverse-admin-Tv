package com.cineverse.admin.service;

import com.cineverse.admin.model.AdminNotification;
import com.cineverse.admin.repository.AdminNotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class NotificationService {

    private final AdminNotificationRepository notificationRepository;

    public NotificationService(AdminNotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<AdminNotification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }

    public AdminNotification createNotification(AdminNotification notification) {
        return notificationRepository.save(notification);
    }

    public Optional<AdminNotification> updateNotification(Long id, AdminNotification input) {
        return notificationRepository.findById(id).map(target -> {
            target.setTitle(input.getTitle());
            target.setMessage(input.getMessage());
            target.setTargetType(input.getTargetType());
            target.setActive(input.isActive());
            return notificationRepository.save(target);
        });
    }

    public boolean deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            return false;
        }
        notificationRepository.deleteById(id);
        return true;
    }
}
