package com.cineverse.admin.controller;

import com.cineverse.admin.model.AppSetting;
import com.cineverse.admin.repository.AppSettingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/settings")
public class AdminSettingsController {

    private final AppSettingRepository appSettingRepository;

    public AdminSettingsController(AppSettingRepository appSettingRepository) {
        this.appSettingRepository = appSettingRepository;
    }

    @GetMapping
    public List<AppSetting> list() {
        return appSettingRepository.findAll();
    }

    @PutMapping("/{key}")
    public ResponseEntity<AppSetting> upsert(
            @PathVariable String key,
            @RequestBody AppSetting payload
    ) {
        AppSetting setting = appSettingRepository.findBySettingKey(key)
                .orElseGet(() -> new AppSetting(key, "", payload.getDescription()));

        setting.setSettingValue(payload.getSettingValue() != null ? payload.getSettingValue() : "");
        if (payload.getDescription() != null) {
            setting.setDescription(payload.getDescription());
        }
        return ResponseEntity.ok(appSettingRepository.save(setting));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!appSettingRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        appSettingRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
