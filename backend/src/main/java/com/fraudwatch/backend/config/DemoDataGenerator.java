package com.fraudwatch.backend.config;

import com.fraudwatch.backend.document.Transaction;
import com.fraudwatch.backend.dto.DashboardSummaryDto;
import com.fraudwatch.backend.dto.FraudDistributionDto;
import com.fraudwatch.backend.dto.TransactionFilterDto;
import com.fraudwatch.backend.dto.TrendDataDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class DemoDataGenerator {

    private static final int DEMO_COUNT = 500;
    private static final String[] SEGMENTS      = {"A_established", "B_premium", "C_new", "D_corporate"};
    private static final String[] CUSTOMER_TYPES = {"customer_based", "global"};
    private static final String[] AMOUNT_BINS    = {"low", "medium", "high", "very_high"};

    private final List<Transaction> demoTransactions;
    private final Instant bootTime;

    public DemoDataGenerator() {
        this.bootTime = Instant.now();
        this.demoTransactions = Collections.unmodifiableList(generateTransactions(DEMO_COUNT));
    }

    public List<Transaction> getDemoTransactions() {
        return demoTransactions;
    }

    public List<Transaction> generateTransactions(int count) {
        Random rng = new Random(42L);
        List<Transaction> transactions = new ArrayList<>(count);
        long thirtyDaysSeconds = 30L * 24 * 3600;

        for (int i = 0; i < count; i++) {
            Transaction t = new Transaction();
            t.setId("demo-" + (i + 1));
            t.setTransactionId("TXN_DEMO_" + String.format("%07d", i + 1));
            t.setCustomerId("CUST_DEMO_" + String.format("%07d", rng.nextInt(10000)));
            t.setSegment(SEGMENTS[rng.nextInt(SEGMENTS.length)]);
            t.setCustomerType(CUSTOMER_TYPES[rng.nextInt(CUSTOMER_TYPES.length)]);

            // Montant log-normal réaliste
            double logNormal = Math.exp(rng.nextGaussian() * 1.5 + 4.0);
            double amount = Math.round(logNormal * 100.0) / 100.0;
            t.setTransactionAmount(amount);
            t.setTransactionAmountBin(amount < 50 ? "low" : amount < 200 ? "medium" : amount < 1000 ? "high" : "very_high");
            t.setAvgAmountDeviationSigma(Math.round(rng.nextGaussian() * 100.0) / 100.0);

            // Timestamp sur les 30 derniers jours
            long offsetSec = (long)(rng.nextDouble() * thirtyDaysSeconds);
            t.setTimestamp(bootTime.minusSeconds(thirtyDaysSeconds).plusSeconds(offsetSec));

            // 10% fraude
            t.setIsFraud(rng.nextDouble() < 0.10 ? 1 : 0);
            transactions.add(t);
        }
        return transactions;
    }

    public DashboardSummaryDto generateSummary() {
        long total = demoTransactions.size();
        long fraudCount  = demoTransactions.stream().filter(t -> Integer.valueOf(1).equals(t.getIsFraud())).count();
        long legitCount  = demoTransactions.stream().filter(t -> Integer.valueOf(0).equals(t.getIsFraud())).count();
        double totalAmt  = demoTransactions.stream()
                .mapToDouble(t -> t.getTransactionAmount() != null ? t.getTransactionAmount() : 0.0).sum();

        DashboardSummaryDto dto = new DashboardSummaryDto();
        dto.setTotalTransactions(total);
        dto.setFraudCount(fraudCount);
        dto.setLegitimateCount(legitCount);
        dto.setFraudRate(total > 0 ? (double) fraudCount / total * 100.0 : 0.0);
        dto.setTotalAmount(Math.round(totalAmt * 100.0) / 100.0);
        dto.setRecentCount(total / 30);
        dto.setDemoMode(true);
        return dto;
    }

    public FraudDistributionDto generateFraudDistribution() {
        long fraudCount   = demoTransactions.stream().filter(t -> Integer.valueOf(1).equals(t.getIsFraud())).count();
        long legitCount   = demoTransactions.stream().filter(t -> Integer.valueOf(0).equals(t.getIsFraud())).count();
        long unknownCount = demoTransactions.stream().filter(t -> t.getIsFraud() == null).count();
        long labeled = fraudCount + legitCount;

        FraudDistributionDto dto = new FraudDistributionDto();
        dto.setFraudCount(fraudCount);
        dto.setLegitimateCount(legitCount);
        dto.setUnknownCount(unknownCount);
        dto.setFraudRate(labeled > 0 ? (double) fraudCount / labeled * 100.0 : 0.0);
        dto.setDemoMode(true);
        return dto;
    }

    public List<TrendDataDto> generateTrends(String period) {
        // Mêmes moments de la journée que les vraies données, avec des parts proches
        int total = demoTransactions.size();
        return List.of(
                demoTrend("Nuit (0h-5h)", total * 0.11, 0.23),
                demoTrend("Matin (6h-12h)", total * 0.27, 0.01),
                demoTrend("Après-midi (12h-18h)", total * 0.34, 0.02),
                demoTrend("Soir (18h-24h)", total * 0.28, 0.05));
    }

    private static TrendDataDto demoTrend(String label, double count, double fraudRate) {
        return new TrendDataDto(label, Math.round(count), Math.round(count * fraudRate));
    }

    public Page<Transaction> pageTransactions(TransactionFilterDto filter, Pageable pageable) {
        List<Transaction> filtered = demoTransactions.stream()
                .filter(t -> {
                    if (filter.getMinAmt() != null && (t.getTransactionAmount() == null || t.getTransactionAmount() < filter.getMinAmt())) return false;
                    if (filter.getMaxAmt() != null && (t.getTransactionAmount() == null || t.getTransactionAmount() > filter.getMaxAmt())) return false;
                    if (filter.getIsFraud() != null && !filter.getIsFraud().equals(t.getIsFraud())) return false;
                    if (filter.getTransactionId() != null && !filter.getTransactionId().isBlank()) {
                        if (!filter.getTransactionId().trim().equals(t.getTransactionId())) return false;
                    }
                    return true;
                })
                .collect(Collectors.toList());

        long total = filtered.size();
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), filtered.size());
        List<Transaction> page = start >= filtered.size() ? List.of() : filtered.subList(start, end);
        return new PageImpl<>(page, pageable, total);
    }
}
