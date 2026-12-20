package com.fraudwatch.backend.service;

import com.fraudwatch.backend.dto.FraudPredictionRequestDto;
import com.fraudwatch.backend.dto.FraudPredictionResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

/**
 * Client HTTP vers le microservice Python (FastAPI) qui héberge
 * le modèle Random Forest de détection de fraude.
 */
@Service
public class FraudDetectionService {

    private static final Logger log = LoggerFactory.getLogger(FraudDetectionService.class);

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ml.service.url:http://localhost:8000}")
    private String mlServiceUrl;

    /**
     * Envoie une transaction au service ML et retourne la prédiction.
     * Retourne null si le service ML est indisponible (fail-safe).
     */
    public FraudPredictionResponseDto predict(FraudPredictionRequestDto request) {
        String url = mlServiceUrl + "/predict";
        try {
            ResponseEntity<FraudPredictionResponseDto> response =
                    restTemplate.postForEntity(url, request, FraudPredictionResponseDto.class);
            return response.getBody();
        } catch (RestClientException e) {
            log.warn("ML service unavailable at {}: {}", url, e.getMessage());
            return null;
        }
    }

    /**
     * Vérifie si le service ML est disponible.
     */
    public boolean isAvailable() {
        try {
            restTemplate.getForObject(mlServiceUrl + "/health", Object.class);
            return true;
        } catch (RestClientException e) {
            return false;
        }
    }
}
