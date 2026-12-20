package com.fraudwatch.backend.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public class PredictionHistoryDto {

    private String id;
    private Instant createdAt;
    private int isFraud;
    private double fraudProbability;
    private double threshold;
    private boolean modelLoaded;
    private List<Map<String, Object>> featureImportance;
    private double transactionAmount;
    private String transactionAmountBin;
    private String merchantCategory;
    private String merchantRiskScore;
    private String ipAddressType;
    private String geoVelocityBin;
    private String cvvMatchStatus;
    private String threeDsAuthResult;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant v) { this.createdAt = v; }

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

    public double getTransactionAmount() { return transactionAmount; }
    public void setTransactionAmount(double v) { this.transactionAmount = v; }

    public String getTransactionAmountBin() { return transactionAmountBin; }
    public void setTransactionAmountBin(String v) { this.transactionAmountBin = v; }

    public String getMerchantCategory() { return merchantCategory; }
    public void setMerchantCategory(String v) { this.merchantCategory = v; }

    public String getMerchantRiskScore() { return merchantRiskScore; }
    public void setMerchantRiskScore(String v) { this.merchantRiskScore = v; }

    public String getIpAddressType() { return ipAddressType; }
    public void setIpAddressType(String v) { this.ipAddressType = v; }

    public String getGeoVelocityBin() { return geoVelocityBin; }
    public void setGeoVelocityBin(String v) { this.geoVelocityBin = v; }

    public String getCvvMatchStatus() { return cvvMatchStatus; }
    public void setCvvMatchStatus(String v) { this.cvvMatchStatus = v; }

    public String getThreeDsAuthResult() { return threeDsAuthResult; }
    public void setThreeDsAuthResult(String v) { this.threeDsAuthResult = v; }
}
