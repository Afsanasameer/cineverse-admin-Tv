package com.cineverse.admin.service;

import com.cineverse.admin.model.AppSetting;
import com.cineverse.admin.repository.AppSettingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class TmdbProxyService {

    private final AppSettingRepository appSettingRepository;
    private final RestClient restClient;
    private final String fallbackTmdbApiKey;

    public TmdbProxyService(
            AppSettingRepository appSettingRepository,
            @Value("${TMDB_API_KEY:}") String fallbackTmdbApiKey
    ) {
        this.appSettingRepository = appSettingRepository;
        this.fallbackTmdbApiKey = fallbackTmdbApiKey != null ? fallbackTmdbApiKey.trim() : "";

        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(6));

        this.restClient = RestClient.builder()
                .baseUrl("https://api.themoviedb.org/3")
                .requestFactory(requestFactory)
                .build();
    }

    public Map<String, Object> search(String query) {
        if (query == null || query.isBlank()) {
            return Map.of("results", List.of());
        }

        String apiKey = appSettingRepository.findBySettingKey("tmdb.apiKey")
                .map(AppSetting::getSettingValue)
                .filter(val -> !val.isBlank())
                .orElse(fallbackTmdbApiKey);

        if (apiKey.isBlank()) {
            return Map.of(
                    "results", List.of(),
                    "warning", "TMDB API key is not configured in local.properties or Settings (tmdb.apiKey)."
            );
        }

        try {
            String encodedQuery = URLEncoder.encode(query.trim(), StandardCharsets.UTF_8);
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.get()
                    .uri("/search/multi?api_key={apiKey}&query={query}", apiKey, encodedQuery)
                    .retrieve()
                    .body(Map.class);

            return response != null ? response : Map.of("results", List.of());
        } catch (Exception ex) {
            return Map.of(
                    "results", List.of(),
                    "warning", "Could not reach api.themoviedb.org from this network (timeout or blocked). Try checking your internet/DNS or add titles manually."
            );
        }
    }
}
