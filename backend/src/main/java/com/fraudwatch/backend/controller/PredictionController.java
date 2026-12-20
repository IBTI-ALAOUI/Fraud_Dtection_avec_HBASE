package com.fraudwatch.backend.controller;

import com.fraudwatch.backend.dto.FraudPredictionRequestDto;
import com.fraudwatch.backend.dto.FraudPredictionResponseDto;
import com.fraudwatch.backend.dto.PagedResponseDto;
import com.fraudwatch.backend.dto.PredictionHistoryDto;
import com.fraudwatch.backend.service.MlService;
import com.fraudwatch.backend.service.PredictionHistoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/predict")
public class PredictionController {

    private final MlService mlService;
    private final PredictionHistoryService historyService;

    public PredictionController(MlService mlService, PredictionHistoryService historyService) {
        this.mlService = mlService;
        this.historyService = historyService;
    }

    /** Score une transaction + sauvegarde dans l'historique */
    @PostMapping
    public ResponseEntity<FraudPredictionResponseDto> predict(
            @Valid @RequestBody FraudPredictionRequestDto request) {
        FraudPredictionResponseDto result = mlService.predict(request);
        // Sauvegarde asynchrone (ne bloque pas la réponse)
        try { historyService.save(request, result); } catch (Exception ignored) {}
        return ResponseEntity.ok(result);
    }

    /** Statut du service ML */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status() {
        return ResponseEntity.ok(Map.of(
                "ml_service_available", mlService.isHealthy(),
                "ml_service_url", "http://localhost:8000"
        ));
    }

    /** Historique paginé des prédictions */
    @GetMapping("/history")
    public ResponseEntity<PagedResponseDto<PredictionHistoryDto>> getHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(historyService.getHistory(page, size));
    }

    /** Statistiques de l'historique */
    @GetMapping("/history/stats")
    public ResponseEntity<Map<String, Object>> getHistoryStats() {
        return ResponseEntity.ok(historyService.getStats());
    }

    /** Vider l'historique */
    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory() {
        historyService.clearHistory();
        return ResponseEntity.noContent().build();
    }
}
