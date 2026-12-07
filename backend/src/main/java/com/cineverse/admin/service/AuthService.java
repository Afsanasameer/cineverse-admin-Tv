package com.cineverse.admin.service;

import com.cineverse.admin.model.AdminUser;
import com.cineverse.admin.repository.AdminUserRepository;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final AdminUserRepository adminUserRepository;

    public AuthService(AdminUserRepository adminUserRepository) {
        this.adminUserRepository = adminUserRepository;
    }

    public Optional<Map<String, Object>> login(String username, String password) {
        if (username == null || password == null) {
            return Optional.empty();
        }
        return adminUserRepository.findByUsername(username.trim())
                .filter(user -> user.getPasswordHash().equals(hashPassword(password)))
                .map(user -> Map.of(
                        "token", UUID.randomUUID().toString(),
                        "username", user.getUsername(),
                        "role", user.getRole()
                ));
    }

    public String hashPassword(String rawPassword) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encoded = digest.digest(rawPassword.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(encoded);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
