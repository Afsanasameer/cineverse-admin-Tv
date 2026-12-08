package com.cineverse.admin.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/tmdb")
public class AdminTmdbController {

    @Value("${tmdb.api.key:}")
    private String tmdbApiKey;

    private final RestClient restClient = RestClient.create("https://api.themoviedb.org/3");

    @GetMapping("/search")
    @SuppressWarnings("unchecked")
    public Map<String, Object> search(@RequestParam String query) {
        if (tmdbApiKey == null || tmdbApiKey.isBlank() || query.isBlank()) {
            return Map.of("results", Collections.emptyList());
        }
        try {
            Map<String, Object> response = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/search/multi")
                            .queryParam("api_key", tmdbApiKey)
                            .queryParam("query", query)
                            .build())
                    .retrieve()
                    .body(Map.class);
            return response != null ? response : Map.of("results", Collections.emptyList());
        } catch (Exception e) {
            return Map.of("results", Collections.emptyList(), "error", "TMDB lookup failed");
        }
    }
}
