package com.fraudwatch.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

public class FraudPredictionResponseDto {

    @JsonProperty("is_fraud")
    private int isFraud;

    @JsonProperty("fraud_probability")
    private double fraudProbability;

    @JsonProperty("threshold")
    private double threshold;

    @JsonProperty("model_loaded")
    private boolean modelLoaded;

    @JsonProperty("feature_importance")
    private List<Map<String, Object>> featureImportance;

    public int getIsFraud() { return isFraud; }
    public void setIsFraud(int v) { this.isFraud = v; }

    public double getFraudProbability() { return fraudProbability; }
    public void setFraudProbability(double v) { this.fraudProbability = v; }

    public double getThreshold() { return threshold; }
    public void setThreshold(double v) { this.threshold = v; }

    public boolean isModelLoaded() { return modelLoaded; }
    public void setModelLoaded(boolean v) { this.modelLoaded = v; }

    public List<Map<String, Object>> getFeatureImportance() { return featureImportance; }
    public void setFeatureImportance(List<Map<String, Object>> v) { this.featureImportance = v; }
}
