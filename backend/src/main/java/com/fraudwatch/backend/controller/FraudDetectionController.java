package com.fraudwatch.backend.controller;

import com.fraudwatch.backend.dto.FraudPredictionRequestDto;
import com.fraudwatch.backend.dto.FraudPredictionResponseDto;
import com.fraudwatch.backend.service.FraudDetectionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ml")
public class FraudDetectionController {

    private final FraudDetectionService fraudDetectionService;

    public FraudDetectionController(FraudDetectionService fraudDetectionService) {
        this.fraudDetectionService = fraudDetectionService;
    }

    /**
     * POST /api/ml/predict
     * Score une transaction via le modèle Random Forest.
     */
    @PostMapping("/predict")
    public ResponseEntity<?> predict(@RequestBody FraudPredictionRequestDto request) {
        FraudPredictionResponseDto result = fraudDetectionService.predict(request);
        if (result == null) {
            return ResponseEntity.status(503)
                    .body(Map.of("error", "ML service unavailable", "code", "ML_SERVICE_DOWN"));
        }
        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/ml/status
     * Vérifie si le service ML est accessible.
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status() {
        boolean available = fraudDetectionService.isAvailable();
        return ResponseEntity.ok(Map.of(
                "mlServiceAvailable", available,
                "mlServiceUrl", "http://localhost:8000"
        ));
    }
}
