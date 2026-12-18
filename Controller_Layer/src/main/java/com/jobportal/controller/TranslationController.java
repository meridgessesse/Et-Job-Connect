package com.jobportal.controller;

import com.jobportal.dto.TranslationRequest;
import com.jobportal.dto.TranslationResponse;
import com.jobportal.service.TranslationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/translate")
@CrossOrigin(origins = "*", maxAge = 3600)
public class TranslationController {

    @Autowired
    private TranslationService translationService;

    @GetMapping("/languages")
    public ResponseEntity<Map<String, Object>> getSupportedLanguages() {
        return ResponseEntity.ok(Map.of(
                "languages", translationService.getSupportedLanguages(),
                "provider", translationService.getActiveProviderName()
        ));
    }

    @PostMapping
    public ResponseEntity<TranslationResponse> translateSingle(@RequestBody TranslationRequest request) {
        String sourceLang = request.getSourceLang() != null ? request.getSourceLang() : "en";
        String targetLang = request.getTargetLang() != null ? request.getTargetLang() : "am";
        String translated = translationService.translateText(request.getText(), sourceLang, targetLang);

        return ResponseEntity.ok(TranslationResponse.builder()
                .sourceLang(sourceLang)
                .targetLang(targetLang)
                .provider(translationService.getActiveProviderName())
                .translatedText(translated)
                .build());
    }

    @PostMapping("/batch")
    public ResponseEntity<TranslationResponse> translateBatch(@RequestBody TranslationRequest request) {
        String sourceLang = request.getSourceLang() != null ? request.getSourceLang() : "en";
        String targetLang = request.getTargetLang() != null ? request.getTargetLang() : "am";
        List<String> texts = request.getTexts() != null ? request.getTexts() : List.of();
        Map<String, String> translations = translationService.translateBatch(texts, sourceLang, targetLang);

        return ResponseEntity.ok(TranslationResponse.builder()
                .sourceLang(sourceLang)
                .targetLang(targetLang)
                .provider(translationService.getActiveProviderName())
                .translations(translations)
                .build());
    }
}
