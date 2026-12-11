package com.cineverse.admin.controller;

import com.cineverse.admin.model.AdminNotification;
import com.cineverse.admin.service.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/notifications")
public class AdminNotificationController {

    private final NotificationService notificationService;

    public AdminNotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<AdminNotification> list() {
        return notificationService.getAllNotifications();
    }

    @PostMapping
    public ResponseEntity<AdminNotification> create(@RequestBody AdminNotification notification) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(notificationService.createNotification(notification));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminNotification> update(
            @PathVariable Long id,
            @RequestBody AdminNotification notification
    ) {
        return notificationService.updateNotification(id, notification)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (notificationService.deleteNotification(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
