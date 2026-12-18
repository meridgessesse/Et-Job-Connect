package com.jobportal.repository;

import com.jobportal.model.TranslationCache;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TranslationCacheRepository extends JpaRepository<TranslationCache, Long> {

    Optional<TranslationCache> findBySourceLangAndTargetLangAndSourceHash(
            String sourceLang,
            String targetLang,
            String sourceHash);

    List<TranslationCache> findBySourceLangAndTargetLangAndSourceHashIn(
            String sourceLang,
            String targetLang,
            Collection<String> sourceHashes);
}
