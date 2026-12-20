package com.fraudwatch.backend.service;

import com.fraudwatch.backend.config.DemoDataGenerator;
import com.fraudwatch.backend.dto.DashboardSummaryDto;
import com.fraudwatch.backend.dto.FraudDistributionDto;
import com.fraudwatch.backend.dto.TrendDataDto;
import com.fraudwatch.backend.repository.StatsRepository;
import com.fraudwatch.backend.repository.StatsRepository.Counters;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private StatsRepository statsRepository;

    @Mock
    private DemoDataGenerator demoDataGenerator;

    @Mock
    private TransactionService transactionService;

    private DashboardService dashboardService;

    @BeforeEach
    void setUp() {
        dashboardService = new DashboardService(statsRepository, demoDataGenerator, transactionService);
    }

    @Test
    void getSummary_returnsDemoData_whenDemoModeActive() {
        when(transactionService.isDemoMode()).thenReturn(true);

        DashboardSummaryDto expected = new DashboardSummaryDto();
        expected.setTotalTransactions(500L);
        expected.setFraudCount(50L);
        expected.setLegitimateCount(450L);
        expected.setFraudRate(10.0);
        expected.setDemoMode(true);

        when(demoDataGenerator.generateSummary()).thenReturn(expected);

        DashboardSummaryDto result = dashboardService.getSummary();

        assertTrue(result.isDemoMode());
        assertEquals(500L, result.getTotalTransactions());
        assertEquals(50L, result.getFraudCount());
        assertEquals(10.0, result.getFraudRate(), 0.001);
        verify(statsRepository, never()).global();
    }

    @Test
    void getSummary_usesCounts_whenRealModeActive() {
        when(transactionService.isDemoMode()).thenReturn(false);
        when(statsRepository.global()).thenReturn(new Counters(1000, 100, 2500.5));

        DashboardSummaryDto result = dashboardService.getSummary();

        assertFalse(result.isDemoMode());
        assertEquals(1000L, result.getTotalTransactions());
        assertEquals(100L, result.getFraudCount());
        assertEquals(900L, result.getLegitimateCount());
        // fraudRate = 100 / (100+900) * 100 = 10.0
        assertEquals(10.0, result.getFraudRate(), 0.001);
        assertEquals(2500.5, result.getTotalAmount(), 0.001);
    }

    @Test
    void getTrends_followsTheOrderOfTheDay() {
        when(transactionService.isDemoMode()).thenReturn(false);
        when(statsRepository.group(StatsRepository.TIME_OF_DAY)).thenReturn(Map.of(
                "evening_18_24", new Counters(30, 3, 0), "late_night_0_5", new Counters(10, 5, 0)));

        List<TrendDataDto> trends = dashboardService.getTrends("daily");

        assertEquals(List.of("Nuit (0h-5h)", "Soir (18h-24h)"),
                trends.stream().map(TrendDataDto::getLabel).toList());
        assertEquals(5, trends.get(0).getFraudCount());
    }

    @Test
    void getFraudDistribution_returnsDemoData_whenDemoModeActive() {
        when(transactionService.isDemoMode()).thenReturn(true);

        FraudDistributionDto expected = new FraudDistributionDto();
        expected.setFraudCount(50L);
        expected.setLegitimateCount(450L);
        expected.setFraudRate(10.0);
        expected.setDemoMode(true);

        when(demoDataGenerator.generateFraudDistribution()).thenReturn(expected);

        FraudDistributionDto result = dashboardService.getFraudDistribution();

        assertTrue(result.isDemoMode());
        assertEquals(50L, result.getFraudCount());
    }
}
