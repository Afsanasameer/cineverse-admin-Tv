package com.cineverse.admin.controller;

import com.cineverse.admin.model.AdminNotification;
import com.cineverse.admin.repository.AdminNotificationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/notifications")
public class AdminNotificationController {

    private final AdminNotificationRepository repository;

    public AdminNotificationController(AdminNotificationRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<AdminNotification> listAll() {
        return repository.findAll();
    }

    @PostMapping
    public AdminNotification create(@RequestBody AdminNotification notification) {
        return repository.save(notification);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
