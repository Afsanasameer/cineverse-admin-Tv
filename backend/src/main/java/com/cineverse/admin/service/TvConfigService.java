package com.cineverse.admin.service;

import com.cineverse.admin.model.AdminNotification;
import com.cineverse.admin.model.CuratedTitle;
import com.cineverse.admin.repository.AdminNotificationRepository;
import com.cineverse.admin.repository.CuratedTitleRepository;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class TvConfigService {

    private final CuratedTitleRepository curatedTitleRepository;
    private final AdminNotificationRepository notificationRepository;

    public TvConfigService(
            CuratedTitleRepository curatedTitleRepository,
            AdminNotificationRepository notificationRepository
    ) {
        this.curatedTitleRepository = curatedTitleRepository;
        this.notificationRepository = notificationRepository;
    }

    public Map<String, Object> getHomeConfig() {
        List<CuratedTitle> featuredTitles =
                curatedTitleRepository.findByActiveTrueAndFeaturedTrueOrderByCreatedAtDesc();

        List<AdminNotification> notifications =
                notificationRepository.findByActiveTrueOrderByCreatedAtDesc();

        Map<Long, String> streamOverrides = new LinkedHashMap<>();
        for (CuratedTitle title : curatedTitleRepository.findByActiveTrueOrderByCreatedAtDesc()) {
            if (title.getStreamUrl() != null && !title.getStreamUrl().isBlank()) {
                streamOverrides.put(title.getTmdbId(), title.getStreamUrl());
            }
        }

        return Map.of(
                "featuredTitles", featuredTitles,
                "notifications", notifications,
                "streamOverrides", streamOverrides
        );
    }
}
