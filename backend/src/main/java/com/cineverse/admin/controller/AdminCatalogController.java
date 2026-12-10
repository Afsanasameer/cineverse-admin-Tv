package com.cineverse.admin.controller;

import com.cineverse.admin.model.CuratedTitle;
import com.cineverse.admin.service.CatalogService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/catalog")
public class AdminCatalogController {

    private final CatalogService catalogService;

    public AdminCatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<CuratedTitle> list() {
        return catalogService.getAllTitles();
    }

    @PostMapping
    public ResponseEntity<CuratedTitle> create(@RequestBody CuratedTitle title) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogService.createOrUpdateTitle(title));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CuratedTitle> update(@PathVariable Long id, @RequestBody CuratedTitle title) {
        return catalogService.updateTitle(id, title)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (catalogService.deleteTitle(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
