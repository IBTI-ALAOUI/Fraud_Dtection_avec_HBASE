package com.fraudwatch.backend.controller;

import com.fraudwatch.backend.dto.*;
import com.fraudwatch.backend.service.DashboardService;
import com.fraudwatch.backend.service.StatisticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final StatisticsService statisticsService;

    public DashboardController(DashboardService dashboardService, StatisticsService statisticsService) {
        this.dashboardService = dashboardService;
        this.statisticsService = statisticsService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDto> getSummary() {
        return ResponseEntity.ok(dashboardService.getSummary());
    }

    @GetMapping("/transaction-trends")
    public ResponseEntity<List<TrendDataDto>> getTransactionTrends(
            @RequestParam(defaultValue = "daily") String period) {
        return ResponseEntity.ok(dashboardService.getTrends(period));
    }

    @GetMapping("/fraud-distribution")
    public ResponseEntity<FraudDistributionDto> getFraudDistribution() {
        return ResponseEntity.ok(dashboardService.getFraudDistribution());
    }

    /** Stats par segment client : total, fraudes, taux */
    @GetMapping("/segment-stats")
    public ResponseEntity<List<SegmentStatsDto>> getSegmentStats() {
        return ResponseEntity.ok(statisticsService.getSegmentStats());
    }

    /** Stats par tranche de montant : low / medium / high / very_high */
    @GetMapping("/amount-bin-stats")
    public ResponseEntity<List<AmountBinStatsDto>> getAmountBinStats() {
        return ResponseEntity.ok(statisticsService.getAmountBinStats());
    }
}
