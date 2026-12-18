package com.jobportal.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobportal.model.TranslationCache;
import com.jobportal.repository.TranslationCacheRepository;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Pattern;

@Service
public class TranslationService {

    private static final Logger log = LoggerFactory.getLogger(TranslationService.class);
    private static final Pattern ETHIOPIC_PATTERN = Pattern.compile("[\\u1200-\\u137F]");
    private static final Pattern NON_TRANSLATABLE_PATTERN = Pattern.compile("^[\\d\\s\\p{Punct}+\\-*/=<>%$€£.,:;()\\[\\]{}@#&]+$");
    private static final Set<String> SUPPORTED_LANGUAGES = Set.of("en", "am");

    @Value("${app.translation.provider:mymemory}")
    private String configuredProvider;

    @Value("${app.translation.api-key:}")
    private String apiKey;

    @Value("${app.translation.api-url:}")
    private String apiUrl;

    @Value("${app.translation.contact-email:}")
    private String contactEmail;

    @Value("${app.translation.azure-region:global}")
    private String azureRegion;

    @Autowired
    private TranslationCacheRepository cacheRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(6))
            .build();

    private final ExecutorService executor = Executors.newFixedThreadPool(3);
    private final ConcurrentHashMap<String, String> memoryCache = new ConcurrentHashMap<>();

    @PreDestroy
    public void shutdown() {
        executor.shutdownNow();
    }

    public List<Map<String, String>> getSupportedLanguages() {
        return List.of(
                Map.of("code", "en", "name", "English", "nativeName", "English"),
                Map.of("code", "am", "name", "Amharic", "nativeName", "አማርኛ")
        );
    }

    public String getActiveProviderName() {
        String provider = normalizeProvider();
        if (("google".equals(provider) || "azure".equals(provider)) && (apiKey == null || apiKey.isBlank())) {
            return "mymemory (fallback)";
        }
        return provider;
    }

    public String translateText(String text, String sourceLang, String targetLang) {
        if (text == null || text.isBlank()) {
            return text;
        }
        Map<String, String> batch = translateBatch(List.of(text), sourceLang, targetLang);
        return batch.getOrDefault(text, text);
    }

    public Map<String, String> translateBatch(List<String> texts, String sourceLang, String targetLang) {
        String src = normalizeLang(sourceLang, "en");
        String tgt = normalizeLang(targetLang, "am");

        Map<String, String> result = new LinkedHashMap<>();
        if (texts == null || texts.isEmpty()) {
            return result;
        }

        if (src.equals(tgt)) {
            for (String item : texts) {
                if (item != null) {
                    result.put(item, item);
                }
            }
            return result;
        }

        List<String> uniqueToResolve = new ArrayList<>();
        Map<String, String> hashByOriginal = new HashMap<>();

        for (String original : texts) {
            if (original == null) continue;
            if (original.isBlank() || NON_TRANSLATABLE_PATTERN.matcher(original.trim()).matches()) {
                result.put(original, original);
                continue;
            }
            String memKey = buildCacheKey(src, tgt, original);
            String cached = memoryCache.get(memKey);
            if (cached != null) {
                result.put(original, cached);
            } else if (!hashByOriginal.containsKey(original)) {
                hashByOriginal.put(original, sha256(original.trim()));
                uniqueToResolve.add(original);
            }
        }

        if (uniqueToResolve.isEmpty()) {
            return result;
        }

        // Batch lookup from database cache
        try {
            List<TranslationCache> dbHits = cacheRepository.findBySourceLangAndTargetLangAndSourceHashIn(
                    src, tgt, hashByOriginal.values());
            Map<String, String> dbMap = new HashMap<>();
            for (TranslationCache hit : dbHits) {
                dbMap.put(hit.getSourceHash(), hit.getTranslatedText());
            }

            List<String> misses = new ArrayList<>();
            for (String original : uniqueToResolve) {
                String hash = hashByOriginal.get(original);
                String dbValue = dbMap.get(hash);
                if (dbValue != null && !dbValue.isBlank()) {
                    String restored = restoreSurroundingWhitespace(original, dbValue);
                    memoryCache.put(buildCacheKey(src, tgt, original), restored);
                    result.put(original, restored);
                } else {
                    misses.add(original);
                }
            }
            uniqueToResolve = misses;
        } catch (Exception ex) {
            log.warn("Failed reading translation_cache from DB: {}", ex.getMessage());
        }

        if (uniqueToResolve.isEmpty()) {
            return result;
        }

        // Call configured real translation API
        Map<String, String> apiTranslations = fetchFromConfiguredProvider(uniqueToResolve, src, tgt);

        List<TranslationCache> toPersist = new ArrayList<>();
        for (String original : uniqueToResolve) {
            String translated = apiTranslations.get(original);
            if (translated != null && !translated.isBlank()) {
                String restored = restoreSurroundingWhitespace(original, translated);
                result.put(original, restored);
                // Only cache genuinely translated outputs
                if (!translated.trim().equalsIgnoreCase(original.trim())) {
                    memoryCache.put(buildCacheKey(src, tgt, original), restored);
                    toPersist.add(TranslationCache.builder()
                            .sourceLang(src)
                            .targetLang(tgt)
                            .sourceHash(hashByOriginal.get(original))
                            .sourceText(original.trim())
                            .translatedText(translated.trim())
                            .provider(getActiveProviderName())
                            .build());
                }
            } else {
                result.put(original, original);
            }
        }

        if (!toPersist.isEmpty()) {
            try {
                cacheRepository.saveAll(toPersist);
            } catch (Exception ex) {
                log.debug("Translation cache save skipped (likely concurrent insert): {}", ex.getMessage());
            }
        }

        return result;
    }

    private Map<String, String> fetchFromConfiguredProvider(List<String> texts, String src, String tgt) {
        String provider = normalizeProvider();

        if ("google".equals(provider) && apiKey != null && !apiKey.isBlank()) {
            try {
                return callGoogleCloudTranslate(texts, src, tgt);
            } catch (Exception ex) {
                log.warn("Google Cloud Translation API failed, falling back to MyMemory: {}", ex.getMessage());
            }
        } else if ("azure".equals(provider) && apiKey != null && !apiKey.isBlank()) {
            try {
                return callAzureTranslator(texts, src, tgt);
            } catch (Exception ex) {
                log.warn("Azure Translator API failed, falling back to MyMemory: {}", ex.getMessage());
            }
        } else if ("libretranslate".equals(provider)) {
            try {
                return callLibreTranslateBatch(texts, src, tgt);
            } catch (Exception ex) {
                log.warn("LibreTranslate API failed, falling back to MyMemory: {}", ex.getMessage());
            }
        }

        return callMyMemoryBatch(texts, src, tgt);
    }

    private Map<String, String> callGoogleCloudTranslate(List<String> texts, String src, String tgt) throws Exception {
        Map<String, String> out = new LinkedHashMap<>();
        String endpoint = (apiUrl != null && !apiUrl.isBlank())
                ? apiUrl
                : "https://translation.googleapis.com/language/translate/v2";
        URI uri = URI.create(endpoint + "?key=" + URLEncoder.encode(apiKey.trim(), StandardCharsets.UTF_8));

        // Google v2 supports up to 128 segments per call; chunk by 40
        for (int i = 0; i < texts.size(); i += 40) {
            List<String> chunk = texts.subList(i, Math.min(i + 40, texts.size()));
            List<String> trimmed = chunk.stream().map(String::trim).toList();

            Map<String, Object> body = new HashMap<>();
            body.put("q", trimmed);
            body.put("source", src);
            body.put("target", tgt);
            body.put("format", "text");

            HttpRequest req = HttpRequest.newBuilder(uri)
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                throw new RuntimeException("HTTP " + resp.statusCode() + ": " + resp.body());
            }

            JsonNode root = objectMapper.readTree(resp.body());
            JsonNode translations = root.path("data").path("translations");
            for (int j = 0; j < chunk.size() && j < translations.size(); j++) {
                String translatedText = translations.get(j).path("translatedText").asText(chunk.get(j));
                out.put(chunk.get(j), translatedText);
            }
        }
        return out;
    }

    private Map<String, String> callAzureTranslator(List<String> texts, String src, String tgt) throws Exception {
        Map<String, String> out = new LinkedHashMap<>();
        String baseUrl = (apiUrl != null && !apiUrl.isBlank())
                ? apiUrl
                : "https://api.cognitive.microsofttranslator.com/translate";
        URI uri = URI.create(baseUrl + "?api-version=3.0&from=" + src + "&to=" + tgt);

        for (int i = 0; i < texts.size(); i += 40) {
            List<String> chunk = texts.subList(i, Math.min(i + 40, texts.size()));
            List<Map<String, String>> payload = chunk.stream()
                    .map(s -> Map.of("Text", s.trim()))
                    .toList();

            HttpRequest.Builder builder = HttpRequest.newBuilder(uri)
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .header("Ocp-Apim-Subscription-Key", apiKey.trim())
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)));

            if (azureRegion != null && !azureRegion.isBlank()) {
                builder.header("Ocp-Apim-Subscription-Region", azureRegion.trim());
            }

            HttpResponse<String> resp = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                throw new RuntimeException("HTTP " + resp.statusCode() + ": " + resp.body());
            }

            JsonNode root = objectMapper.readTree(resp.body());
            for (int j = 0; j < chunk.size() && j < root.size(); j++) {
                String translatedText = root.get(j).path("translations").get(0).path("text").asText(chunk.get(j));
                out.put(chunk.get(j), translatedText);
            }
        }
        return out;
    }

    private Map<String, String> callLibreTranslateBatch(List<String> texts, String src, String tgt) {
        String endpoint = (apiUrl != null && !apiUrl.isBlank())
                ? apiUrl
                : "https://libretranslate.com/translate";
        return runParallelTranslations(texts, original -> {
            Map<String, Object> body = new HashMap<>();
            body.put("q", original.trim());
            body.put("source", src);
            body.put("target", tgt);
            body.put("format", "text");
            if (apiKey != null && !apiKey.isBlank()) {
                body.put("api_key", apiKey.trim());
            }
            HttpRequest req = HttpRequest.newBuilder(URI.create(endpoint))
                    .timeout(Duration.ofSeconds(8))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                throw new RuntimeException("HTTP " + resp.statusCode());
            }
            JsonNode node = objectMapper.readTree(resp.body());
            return node.path("translatedText").asText(original);
        });
    }

    private Map<String, String> callMyMemoryBatch(List<String> texts, String src, String tgt) {
        return runParallelTranslations(texts, original -> callMyMemorySingle(original, src, tgt));
    }

    private String callMyMemorySingle(String original, String src, String tgt) throws Exception {
        String trimmed = original.trim();
        if (trimmed.length() > 490) {
            return translateLongText(trimmed, src, tgt);
        }

        String candidate = queryMyMemoryRaw(trimmed, src, tgt);
        if (needsBetterMatch(trimmed, candidate, tgt)) {
            String lower = trimmed.toLowerCase(Locale.ROOT);
            String retryInput = !lower.equals(trimmed) ? lower : (trimmed + ".");
            String retryCandidate = queryMyMemoryRaw(retryInput, src, tgt);
            if (!needsBetterMatch(trimmed, retryCandidate, tgt)) {
                candidate = retryCandidate.endsWith(".") && !trimmed.endsWith(".")
                        ? retryCandidate.substring(0, retryCandidate.length() - 1)
                        : retryCandidate;
            }
        }
        return (candidate == null || candidate.isBlank()) ? trimmed : candidate;
    }

    private String queryMyMemoryRaw(String queryText, String src, String tgt) throws Exception {
        StringBuilder url = new StringBuilder("https://api.mymemory.translated.net/get?q=")
                .append(URLEncoder.encode(queryText, StandardCharsets.UTF_8))
                .append("&langpair=")
                .append(URLEncoder.encode(src + "|" + tgt, StandardCharsets.UTF_8));

        if (apiKey != null && !apiKey.isBlank()) {
            url.append("&key=").append(URLEncoder.encode(apiKey.trim(), StandardCharsets.UTF_8));
        }
        if (contactEmail != null && !contactEmail.isBlank()) {
            url.append("&de=").append(URLEncoder.encode(contactEmail.trim(), StandardCharsets.UTF_8));
        }

        HttpRequest req = HttpRequest.newBuilder(URI.create(url.toString()))
                .timeout(Duration.ofSeconds(8))
                .header("Accept", "application/json")
                .header("User-Agent", "ETJobConnect/1.0 (+https://etjobconnect.et)")
                .GET()
                .build();

        HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        if (resp.statusCode() == 429) {
            Thread.sleep(350);
            resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        }
        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
            throw new RuntimeException("MyMemory HTTP " + resp.statusCode());
        }

        JsonNode root = objectMapper.readTree(resp.body());
        String primary = root.path("responseData").path("translatedText").asText("");
        JsonNode matches = root.path("matches");

        if (needsBetterMatch(queryText, primary, tgt) && matches.isArray()) {
            String bestNeural = null;
            String bestHighMatch = null;
            for (JsonNode match : matches) {
                String candidate = match.path("translation").asText("");
                if (candidate.isBlank() || candidate.equalsIgnoreCase(queryText)) {
                    continue;
                }
                String createdBy = match.path("created-by").asText("");
                double matchScore = match.path("match").asDouble(0.0);
                int quality = match.path("quality").asInt(0);
                boolean hasEthiopic = ETHIOPIC_PATTERN.matcher(candidate).find();

                if ("MT!".equalsIgnoreCase(createdBy) && (!"am".equals(tgt) || hasEthiopic)) {
                    bestNeural = candidate;
                    break;
                }
                if (bestHighMatch == null && matchScore >= 0.90 && quality > 0 && (!"am".equals(tgt) || hasEthiopic)) {
                    bestHighMatch = candidate;
                }
            }
            if (bestNeural != null) {
                return bestNeural;
            }
            if (bestHighMatch != null) {
                return bestHighMatch;
            }
        }

        return primary.isBlank() ? queryText : primary;
    }

    private String translateLongText(String text, String src, String tgt) throws Exception {
        String[] sentences = text.split("(?<=[.!?\\n])\\s+");
        StringBuilder sb = new StringBuilder();
        StringBuilder chunk = new StringBuilder();
        for (String sentence : sentences) {
            if (chunk.length() + sentence.length() + 1 > 450 && chunk.length() > 0) {
                if (sb.length() > 0) sb.append(" ");
                sb.append(callMyMemorySingle(chunk.toString(), src, tgt));
                chunk.setLength(0);
            }
            if (chunk.length() > 0) chunk.append(" ");
            chunk.append(sentence);
        }
        if (chunk.length() > 0) {
            if (sb.length() > 0) sb.append(" ");
            sb.append(callMyMemorySingle(chunk.toString(), src, tgt));
        }
        return sb.toString();
    }

    private boolean needsBetterMatch(String original, String candidate, String targetLang) {
        if (candidate == null || candidate.isBlank()) return true;
        if (candidate.trim().equalsIgnoreCase(original.trim())) return true;
        return "am".equals(targetLang) && !ETHIOPIC_PATTERN.matcher(candidate).find();
    }

    @FunctionalInterface
    private interface SingleTranslator {
        String translate(String text) throws Exception;
    }

    private Map<String, String> runParallelTranslations(List<String> texts, SingleTranslator fn) {
        Map<String, Future<String>> futures = new LinkedHashMap<>();
        for (String text : texts) {
            futures.put(text, executor.submit(() -> {
                try {
                    return fn.translate(text);
                } catch (Exception ex) {
                    log.debug("Translation call failed for '{}': {}", text, ex.getMessage());
                    return text;
                }
            }));
        }

        Map<String, String> out = new LinkedHashMap<>();
        for (Map.Entry<String, Future<String>> entry : futures.entrySet()) {
            try {
                out.put(entry.getKey(), entry.getValue().get(12, TimeUnit.SECONDS));
            } catch (Exception ex) {
                out.put(entry.getKey(), entry.getKey());
            }
        }
        return out;
    }

    private String normalizeProvider() {
        return (configuredProvider == null || configuredProvider.isBlank())
                ? "mymemory"
                : configuredProvider.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeLang(String lang, String fallback) {
        if (lang == null || lang.isBlank()) return fallback;
        String norm = lang.trim().toLowerCase(Locale.ROOT);
        if (norm.contains("-")) norm = norm.substring(0, norm.indexOf('-'));
        return SUPPORTED_LANGUAGES.contains(norm) ? norm : fallback;
    }

    private String buildCacheKey(String src, String tgt, String original) {
        return src + "|" + tgt + "|" + original.trim();
    }

    private String restoreSurroundingWhitespace(String original, String translated) {
        int start = 0;
        while (start < original.length() && Character.isWhitespace(original.charAt(start))) start++;
        int end = original.length();
        while (end > start && Character.isWhitespace(original.charAt(end - 1))) end--;
        return original.substring(0, start) + translated.trim() + original.substring(end);
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception ex) {
            return Integer.toHexString(input.hashCode());
        }
    }
}
