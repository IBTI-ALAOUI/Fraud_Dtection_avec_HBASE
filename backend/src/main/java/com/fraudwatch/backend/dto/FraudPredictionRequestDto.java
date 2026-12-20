package com.fraudwatch.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Payload envoyé au service ML Python pour scorer une transaction.
 * Les noms de champs correspondent exactement aux features du modèle (snake_case).
 */
public class FraudPredictionRequestDto {

    @JsonProperty("transaction_amount")
    private double transactionAmount;

    @JsonProperty("transaction_amount_bin")
    private String transactionAmountBin;

    @JsonProperty("avg_amount_deviation_sigma")
    private double avgAmountDeviationSigma;

    @JsonProperty("merchant_category")
    private String merchantCategory;

    @JsonProperty("merchant_risk_score")
    private String merchantRiskScore;

    @JsonProperty("merchant_category_vs_history")
    private String merchantCategoryVsHistory;

    @JsonProperty("geo_velocity_kmh")
    private double geoVelocityKmh;

    @JsonProperty("geo_velocity_bin")
    private String geoVelocityBin;

    @JsonProperty("geo_distance_km")
    private double geoDistanceKm;

    @JsonProperty("geo_distance_bin")
    private String geoDistanceBin;

    @JsonProperty("merchant_location")
    private String merchantLocation;

    @JsonProperty("country_consistency")
    private String countryConsistency;

    @JsonProperty("ip_address_type")
    private String ipAddressType;

    @JsonProperty("device_fingerprint_match")
    private String deviceFingerprintMatch;

    @JsonProperty("session_duration_sec")
    private double sessionDurationSec;

    @JsonProperty("session_duration_bin")
    private String sessionDurationBin;

    @JsonProperty("network_carrier_type")
    private String networkCarrierType;

    @JsonProperty("cards_on_device_30d")
    private int cardsOnDevice30d;

    @JsonProperty("cvv_match_status")
    private String cvvMatchStatus;

    @JsonProperty("three_ds_auth_result")
    private String threeDsAuthResult;

    @JsonProperty("tokenization_used")
    private String tokenizationUsed;

    @JsonProperty("failed_attempts_before_success")
    private int failedAttemptsBeforeSuccess;

    @JsonProperty("transaction_velocity_1h")
    private String transactionVelocity1h;

    @JsonProperty("time_of_transaction")
    private String timeOfTransaction;

    @JsonProperty("account_credential_change_recency")
    private String accountCredentialChangeRecency;

    @JsonProperty("card_present_cnp")
    private String cardPresentCnp;

    @JsonProperty("order_shipping_speed")
    private String orderShippingSpeed;

    @JsonProperty("account_age_days")
    private int accountAgeDays;

    @JsonProperty("chargeback_history_count")
    private int chargebackHistoryCount;

    @JsonProperty("customer_id")
    private Double customerId;

    @JsonProperty("customer_type")
    private String customerType = "customer_based";

    // ── Getters / Setters ─────────────────────────────────────────────────────

    public double getTransactionAmount() { return transactionAmount; }
    public void setTransactionAmount(double v) { this.transactionAmount = v; }

    public String getTransactionAmountBin() { return transactionAmountBin; }
    public void setTransactionAmountBin(String v) { this.transactionAmountBin = v; }

    public double getAvgAmountDeviationSigma() { return avgAmountDeviationSigma; }
    public void setAvgAmountDeviationSigma(double v) { this.avgAmountDeviationSigma = v; }

    public String getMerchantCategory() { return merchantCategory; }
    public void setMerchantCategory(String v) { this.merchantCategory = v; }

    public String getMerchantRiskScore() { return merchantRiskScore; }
    public void setMerchantRiskScore(String v) { this.merchantRiskScore = v; }

    public String getMerchantCategoryVsHistory() { return merchantCategoryVsHistory; }
    public void setMerchantCategoryVsHistory(String v) { this.merchantCategoryVsHistory = v; }

    public double getGeoVelocityKmh() { return geoVelocityKmh; }
    public void setGeoVelocityKmh(double v) { this.geoVelocityKmh = v; }

    public String getGeoVelocityBin() { return geoVelocityBin; }
    public void setGeoVelocityBin(String v) { this.geoVelocityBin = v; }

    public double getGeoDistanceKm() { return geoDistanceKm; }
    public void setGeoDistanceKm(double v) { this.geoDistanceKm = v; }

    public String getGeoDistanceBin() { return geoDistanceBin; }
    public void setGeoDistanceBin(String v) { this.geoDistanceBin = v; }

    public String getMerchantLocation() { return merchantLocation; }
    public void setMerchantLocation(String v) { this.merchantLocation = v; }

    public String getCountryConsistency() { return countryConsistency; }
    public void setCountryConsistency(String v) { this.countryConsistency = v; }

    public String getIpAddressType() { return ipAddressType; }
    public void setIpAddressType(String v) { this.ipAddressType = v; }

    public String getDeviceFingerprintMatch() { return deviceFingerprintMatch; }
    public void setDeviceFingerprintMatch(String v) { this.deviceFingerprintMatch = v; }

    public double getSessionDurationSec() { return sessionDurationSec; }
    public void setSessionDurationSec(double v) { this.sessionDurationSec = v; }

    public String getSessionDurationBin() { return sessionDurationBin; }
    public void setSessionDurationBin(String v) { this.sessionDurationBin = v; }

    public String getNetworkCarrierType() { return networkCarrierType; }
    public void setNetworkCarrierType(String v) { this.networkCarrierType = v; }

    public int getCardsOnDevice30d() { return cardsOnDevice30d; }
    public void setCardsOnDevice30d(int v) { this.cardsOnDevice30d = v; }

    public String getCvvMatchStatus() { return cvvMatchStatus; }
    public void setCvvMatchStatus(String v) { this.cvvMatchStatus = v; }

    public String getThreeDsAuthResult() { return threeDsAuthResult; }
    public void setThreeDsAuthResult(String v) { this.threeDsAuthResult = v; }

    public String getTokenizationUsed() { return tokenizationUsed; }
    public void setTokenizationUsed(String v) { this.tokenizationUsed = v; }

    public int getFailedAttemptsBeforeSuccess() { return failedAttemptsBeforeSuccess; }
    public void setFailedAttemptsBeforeSuccess(int v) { this.failedAttemptsBeforeSuccess = v; }

    public String getTransactionVelocity1h() { return transactionVelocity1h; }
    public void setTransactionVelocity1h(String v) { this.transactionVelocity1h = v; }

    public String getTimeOfTransaction() { return timeOfTransaction; }
    public void setTimeOfTransaction(String v) { this.timeOfTransaction = v; }

    public String getAccountCredentialChangeRecency() { return accountCredentialChangeRecency; }
    public void setAccountCredentialChangeRecency(String v) { this.accountCredentialChangeRecency = v; }

    public String getCardPresentCnp() { return cardPresentCnp; }
    public void setCardPresentCnp(String v) { this.cardPresentCnp = v; }

    public String getOrderShippingSpeed() { return orderShippingSpeed; }
    public void setOrderShippingSpeed(String v) { this.orderShippingSpeed = v; }

    public int getAccountAgeDays() { return accountAgeDays; }
    public void setAccountAgeDays(int v) { this.accountAgeDays = v; }

    public int getChargebackHistoryCount() { return chargebackHistoryCount; }
    public void setChargebackHistoryCount(int v) { this.chargebackHistoryCount = v; }

    public Double getCustomerId() { return customerId; }
    public void setCustomerId(Double v) { this.customerId = v; }

    public String getCustomerType() { return customerType; }
    public void setCustomerType(String v) { this.customerType = v; }
}
