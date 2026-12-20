package com.fraudwatch.backend.dto;

public class SegmentStatsDto {
    private String segment;
    private long totalCount;
    private long fraudCount;
    private double fraudRate;

    public SegmentStatsDto() {}

    public SegmentStatsDto(String segment, long totalCount, long fraudCount) {
        this.segment = segment;
        this.totalCount = totalCount;
        this.fraudCount = fraudCount;
        this.fraudRate = totalCount > 0 ? (double) fraudCount / totalCount * 100.0 : 0.0;
    }

    public String getSegment() { return segment; }
    public void setSegment(String s) { this.segment = s; }

    public long getTotalCount() { return totalCount; }
    public void setTotalCount(long v) { this.totalCount = v; }

    public long getFraudCount() { return fraudCount; }
    public void setFraudCount(long v) { this.fraudCount = v; }

    public double getFraudRate() { return fraudRate; }
    public void setFraudRate(double v) { this.fraudRate = v; }
}
