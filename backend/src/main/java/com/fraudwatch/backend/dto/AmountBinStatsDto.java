package com.fraudwatch.backend.dto;

public class AmountBinStatsDto {
    private String bin;
    private long totalCount;
    private long fraudCount;
    private double fraudRate;

    public AmountBinStatsDto() {}

    public AmountBinStatsDto(String bin, long totalCount, long fraudCount) {
        this.bin = bin;
        this.totalCount = totalCount;
        this.fraudCount = fraudCount;
        this.fraudRate = totalCount > 0 ? (double) fraudCount / totalCount * 100.0 : 0.0;
    }

    public String getBin() { return bin; }
    public void setBin(String b) { this.bin = b; }

    public long getTotalCount() { return totalCount; }
    public void setTotalCount(long v) { this.totalCount = v; }

    public long getFraudCount() { return fraudCount; }
    public void setFraudCount(long v) { this.fraudCount = v; }

    public double getFraudRate() { return fraudRate; }
    public void setFraudRate(double v) { this.fraudRate = v; }
}
