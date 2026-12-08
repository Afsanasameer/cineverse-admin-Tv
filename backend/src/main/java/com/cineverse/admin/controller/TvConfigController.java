package com.cineverse.admin.controller;

import com.cineverse.admin.repository.AdminNotificationRepository;
import com.cineverse.admin.repository.CuratedTitleRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
@RequestMapping("/api/tv")
public class TvConfigController {

    private final CuratedTitleRepository titleRepository;
    private final AdminNotificationRepository notificationRepository;

    public TvConfigController(
            CuratedTitleRepository titleRepository,
            AdminNotificationRepository notificationRepository
    ) {
        this.titleRepository = titleRepository;
        this.notificationRepository = notificationRepository;
    }

    @GetMapping("/home-config")
    public Map<String, Object> getHomeConfig() {
        var allTitles = titleRepository.findAll();
        var streamOverrides = allTitles.stream()
                .filter(t -> t.getTmdbId() != null && t.getStreamUrl() != null && !t.getStreamUrl().isBlank())
                .collect(java.util.stream.Collectors.toMap(
                        t -> String.valueOf(t.getTmdbId()),
                        t -> t.getStreamUrl(),
                        (a, b) -> b
                ));

        return Map.of(
                "featuredTitles", titleRepository.findByFeaturedTrue(),
                "notifications", notificationRepository.findByActiveTrueOrderByCreatedAtDesc(),
                "streamOverrides", streamOverrides
        );
    }
}
