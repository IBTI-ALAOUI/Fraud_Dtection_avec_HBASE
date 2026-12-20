package com.fraudwatch.backend.dto;

import java.time.Instant;

public class TransactionDetailDto {

    private String id;
    private String transactionId;
    private String customerId;
    private String segment;
    private String customerType;
    private Integer isFraud;
    private Double transactionAmt;
    private String transactionAmountBin;
    private Double avgAmountDeviationSigma;
    private Instant timestamp;
    private boolean demoMode;

    public TransactionDetailDto() {}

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

    public Double getTransactionAmt() { return transactionAmt; }
    public void setTransactionAmt(Double transactionAmt) { this.transactionAmt = transactionAmt; }

    public String getTransactionAmountBin() { return transactionAmountBin; }
    public void setTransactionAmountBin(String transactionAmountBin) { this.transactionAmountBin = transactionAmountBin; }

    public Double getAvgAmountDeviationSigma() { return avgAmountDeviationSigma; }
    public void setAvgAmountDeviationSigma(Double avgAmountDeviationSigma) { this.avgAmountDeviationSigma = avgAmountDeviationSigma; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }

    public boolean isDemoMode() { return demoMode; }
    public void setDemoMode(boolean demoMode) { this.demoMode = demoMode; }
}
