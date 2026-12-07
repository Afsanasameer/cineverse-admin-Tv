package com.cineverse.admin.repository;

import com.cineverse.admin.model.CuratedTitle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CuratedTitleRepository extends JpaRepository<CuratedTitle, Long> {
    List<CuratedTitle> findByFeaturedTrue();
}
