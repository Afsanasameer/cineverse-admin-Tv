package com.cineverse.admin.config;

import com.cineverse.admin.model.AdminUser;
import com.cineverse.admin.model.AppSetting;
import com.cineverse.admin.repository.AdminUserRepository;
import com.cineverse.admin.repository.AppSettingRepository;
import com.cineverse.admin.service.AuthService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final AdminUserRepository adminUserRepository;
    private final AppSettingRepository appSettingRepository;
    private final AuthService authService;

    public DataInitializer(
            AdminUserRepository adminUserRepository,
            AppSettingRepository appSettingRepository,
            AuthService authService
    ) {
        this.adminUserRepository = adminUserRepository;
        this.appSettingRepository = appSettingRepository;
        this.authService = authService;
    }

    @Override
    public void run(String... args) {
        if (adminUserRepository.findByUsername("admin").isEmpty()) {
            String hash = authService.hashPassword("admin123");
            adminUserRepository.save(new AdminUser("admin", hash, "ADMIN"));
        }

        if (appSettingRepository.findBySettingKey("tmdb.apiKey").isEmpty()) {
            appSettingRepository.save(new AppSetting(
                    "tmdb.apiKey",
                    "",
                    "TMDB v3 API key used by the admin catalog search proxy"
            ));
        }

        if (appSettingRepository.findBySettingKey("tv.appName").isEmpty()) {
            appSettingRepository.save(new AppSetting(
                    "tv.appName",
                    "Cineverse TV",
                    "Display name shown in the Android TV app"
            ));
        }
    }
}
