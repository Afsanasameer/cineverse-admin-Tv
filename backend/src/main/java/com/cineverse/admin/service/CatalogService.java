package com.cineverse.admin.service;

import com.cineverse.admin.model.CuratedTitle;
import com.cineverse.admin.repository.CuratedTitleRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CatalogService {

    private final CuratedTitleRepository curatedTitleRepository;

    public CatalogService(CuratedTitleRepository curatedTitleRepository) {
        this.curatedTitleRepository = curatedTitleRepository;
    }

    public List<CuratedTitle> getAllTitles() {
        return curatedTitleRepository.findAll();
    }

    public Optional<CuratedTitle> getTitleById(Long id) {
        return curatedTitleRepository.findById(id);
    }

    public CuratedTitle createOrUpdateTitle(CuratedTitle input) {
        Optional<CuratedTitle> existing = curatedTitleRepository.findByTmdbId(input.getTmdbId());
        if (existing.isPresent()) {
            CuratedTitle target = existing.get();
            target.setTitle(input.getTitle());
            target.setMediaType(input.getMediaType());
            target.setPosterPath(input.getPosterPath());
            target.setBackdropPath(input.getBackdropPath());
            target.setOverview(input.getOverview());
            target.setStreamUrl(input.getStreamUrl());
            target.setFeatured(input.isFeatured());
            target.setActive(input.isActive());
            return curatedTitleRepository.save(target);
        }
        return curatedTitleRepository.save(input);
    }

    public Optional<CuratedTitle> updateTitle(Long id, CuratedTitle input) {
        return curatedTitleRepository.findById(id).map(target -> {
            target.setTitle(input.getTitle());
            target.setMediaType(input.getMediaType());
            target.setPosterPath(input.getPosterPath());
            target.setBackdropPath(input.getBackdropPath());
            target.setOverview(input.getOverview());
            target.setStreamUrl(input.getStreamUrl());
            target.setFeatured(input.isFeatured());
            target.setActive(input.isActive());
            return curatedTitleRepository.save(target);
        });
    }

    public boolean deleteTitle(Long id) {
        if (!curatedTitleRepository.existsById(id)) {
            return false;
        }
        curatedTitleRepository.deleteById(id);
        return true;
    }
}
