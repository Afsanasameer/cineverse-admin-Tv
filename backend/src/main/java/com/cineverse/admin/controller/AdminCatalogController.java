package com.cineverse.admin.controller;

import com.cineverse.admin.model.CuratedTitle;
import com.cineverse.admin.repository.CuratedTitleRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/catalog")
public class AdminCatalogController {

    private final CuratedTitleRepository repository;

    public AdminCatalogController(CuratedTitleRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<CuratedTitle> listAll() {
        return repository.findAll();
    }

    @PostMapping
    public CuratedTitle create(@RequestBody CuratedTitle item) {
        return repository.save(item);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CuratedTitle> update(@PathVariable Long id, @RequestBody CuratedTitle updated) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setTmdbId(updated.getTmdbId());
                    existing.setTitle(updated.getTitle());
                    existing.setMediaType(updated.getMediaType());
                    existing.setStreamUrl(updated.getStreamUrl());
                    existing.setFeatured(updated.isFeatured());
                    existing.setKidsSafe(updated.isKidsSafe());
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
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
