package com.cineverse.admin.repository;

import com.cineverse.admin.model.CuratedTitle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CuratedTitleRepository extends JpaRepository<CuratedTitle, Long> {
    Optional<CuratedTitle> findByTmdbId(Long tmdbId);
    List<CuratedTitle> findByActiveTrueAndFeaturedTrueOrderByCreatedAtDesc();
    List<CuratedTitle> findByActiveTrueOrderByCreatedAtDesc();
}
