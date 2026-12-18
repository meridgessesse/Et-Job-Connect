package com.jobportal.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "translation_cache",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_translation_lookup", columnNames = { "source_lang", "target_lang", "source_hash" })
    },
    indexes = {
        @Index(name = "idx_translation_lookup", columnList = "source_lang,target_lang,source_hash")
    }
)
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TranslationCache {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "source_lang", nullable = false, length = 12)
    private String sourceLang;

    @Column(name = "target_lang", nullable = false, length = 12)
    private String targetLang;

    @Column(name = "source_hash", nullable = false, length = 64)
    private String sourceHash;

    @Column(name = "source_text", nullable = false, columnDefinition = "TEXT")
    private String sourceText;

    @Column(name = "translated_text", nullable = false, columnDefinition = "TEXT")
    private String translatedText;

    @Column(name = "provider", length = 32)
    private String provider;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
