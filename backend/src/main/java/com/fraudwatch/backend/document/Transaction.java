package com.fraudwatch.backend.document;

import java.time.Instant;

/**
 * Ligne de la table HBase `transactions` (famille t).
 * timestamp reste null avec credit_card_fraud.csv, qui n'a pas de dates.
 */
public class Transaction {
    private String id;
    private String transactionId;
    private String customerId;
    private String segment;
    private String customerType;
    private Integer isFraud;
    private Double transactionAmount;
    private String transactionAmountBin;
    private Double avgAmountDeviationSigma;
    private Instant timestamp;

    // ── Getters / Setters ─────────────────────────────────────────────────────

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public String getSegment() { return segment; }
    public void setSegment(String segment) { this.segment = segment; }

    public String getCustomerType() { return customerType; }
    public void setCustomerType(String customerType) { this.customerType = customerType; }

    public Integer getIsFraud() { return isFraud; }
    public void setIsFraud(Integer isFraud) { this.isFraud = isFraud; }

    public Double getTransactionAmount() { return transactionAmount; }
    public void setTransactionAmount(Double transactionAmount) { this.transactionAmount = transactionAmount; }

    public String getTransactionAmountBin() { return transactionAmountBin; }
    public void setTransactionAmountBin(String transactionAmountBin) { this.transactionAmountBin = transactionAmountBin; }

    public Double getAvgAmountDeviationSigma() { return avgAmountDeviationSigma; }
    public void setAvgAmountDeviationSigma(Double avgAmountDeviationSigma) { this.avgAmountDeviationSigma = avgAmountDeviationSigma; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }

    // ── Compatibilité avec l'ancien code (alias) ──────────────────────────────

    /** Alias pour la compatibilité avec TransactionMapper / DemoDataGenerator */
    public Double getTransactionAmt() { return transactionAmount; }
    public void setTransactionAmt(Double v) { this.transactionAmount = v; }

    public Long getTransactionDT() {
        return timestamp != null ? timestamp.getEpochSecond() : null;
    }

    public String getProductCD() { return transactionAmountBin; }
    public String getCard4() { return customerType; }
    public String getCard6() { return segment; }
    public String getPEmaildomain() { return null; }
    public String getREmaildomain() { return null; }
    public Instant getImportedAt() { return timestamp; }
    public void setImportedAt(Instant v) { this.timestamp = v; }
}
