package com.cineverse.admin.controller;

import com.cineverse.admin.service.TvConfigService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/tv")
public class TvConfigController {

    private final TvConfigService tvConfigService;

    public TvConfigController(TvConfigService tvConfigService) {
        this.tvConfigService = tvConfigService;
    }

    @GetMapping("/home-config")
    public Map<String, Object> getHomeConfig() {
        return tvConfigService.getHomeConfig();
    }
}
