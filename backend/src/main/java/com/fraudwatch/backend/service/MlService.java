package com.fraudwatch.backend.service;

import com.fraudwatch.backend.dto.FraudPredictionRequestDto;
import com.fraudwatch.backend.dto.FraudPredictionResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;

/**
 * Client HTTP vers le microservice ML Python (FastAPI sur port 8000).
 * En cas d'indisponibilité du service ML, retourne un résultat "fallback"
 * pour ne pas bloquer l'application principale.
 */
@Service
public class MlService {

    private static final Logger log = LoggerFactory.getLogger(MlService.class);

    private final RestTemplate restTemplate;

    @Value("${ml.service.url:http://localhost:8000}")
    private String mlServiceUrl;

    public MlService(RestTemplateBuilder builder) {
        // 5s connexion, 30s lecture (première prédiction peut être lente)
        this.restTemplate = builder
                .setConnectTimeout(Duration.ofSeconds(5))
                .setReadTimeout(Duration.ofSeconds(30))
                .build();
    }

    /**
     * Envoie une transaction au service ML et récupère la prédiction.
     *
     * @param request les features de la transaction
     * @return la prédiction (isFraud, fraudProbability) ou un fallback si le service est down
     */
    public FraudPredictionResponseDto predict(FraudPredictionRequestDto request) {
        String url = mlServiceUrl + "/predict";
        try {
            FraudPredictionResponseDto response =
                    restTemplate.postForObject(url, request, FraudPredictionResponseDto.class);
            if (response == null) {
                log.warn("ML service returned null response");
                return fallback();
            }
            return response;
        } catch (RestClientException e) {
            log.warn("ML service unavailable ({}): {}", url, e.getMessage());
            return fallback();
        }
    }

    /**
     * Vérifie si le service ML est disponible.
     */
    public boolean isHealthy() {
        try {
            String url = mlServiceUrl + "/health";
            restTemplate.getForObject(url, String.class);
            return true;
        } catch (RestClientException e) {
            return false;
        }
    }

    /** Retourne un résultat neutre quand le service ML est inaccessible. */
    private FraudPredictionResponseDto fallback() {
        FraudPredictionResponseDto dto = new FraudPredictionResponseDto();
        dto.setIsFraud(-1);           // -1 = score indisponible
        dto.setFraudProbability(-1.0);
        dto.setThreshold(0.596);
        dto.setModelLoaded(false);
        return dto;
    }
}
