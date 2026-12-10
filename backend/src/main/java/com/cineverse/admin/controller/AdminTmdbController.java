package com.cineverse.admin.controller;

import com.cineverse.admin.service.TmdbProxyService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/tmdb")
public class AdminTmdbController {

    private final TmdbProxyService tmdbProxyService;

    public AdminTmdbController(TmdbProxyService tmdbProxyService) {
        this.tmdbProxyService = tmdbProxyService;
    }

    @GetMapping("/search")
    public Map<String, Object> search(@RequestParam(name = "query", defaultValue = "") String query) {
        return tmdbProxyService.search(query);
    }
}
