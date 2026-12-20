package com.fraudwatch.backend.service;

import com.fraudwatch.backend.config.DemoDataGenerator;
import com.fraudwatch.backend.dto.DashboardSummaryDto;
import com.fraudwatch.backend.dto.FraudDistributionDto;
import com.fraudwatch.backend.dto.TrendDataDto;
import com.fraudwatch.backend.repository.StatsRepository;
import com.fraudwatch.backend.repository.StatsRepository.Counters;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    /** Valeurs de time_of_transaction, dans l'ordre de la journée. */
    private static final Map<String, String> TIMES_OF_DAY = new LinkedHashMap<>();
    static {
        TIMES_OF_DAY.put("late_night_0_5", "Nuit (0h-5h)");
        TIMES_OF_DAY.put("morning_6_12", "Matin (6h-12h)");
        TIMES_OF_DAY.put("afternoon_12_18", "Après-midi (12h-18h)");
        TIMES_OF_DAY.put("evening_18_24", "Soir (18h-24h)");
    }

    private final StatsRepository statsRepository;
    private final DemoDataGenerator demoDataGenerator;
    private final TransactionService transactionService;

    public DashboardService(StatsRepository statsRepository,
                            DemoDataGenerator demoDataGenerator,
                            TransactionService transactionService) {
        this.statsRepository = statsRepository;
        this.demoDataGenerator = demoDataGenerator;
        this.transactionService = transactionService;
    }

    public DashboardSummaryDto getSummary() {
        if (transactionService.isDemoMode()) {
            return demoDataGenerator.generateSummary();
        }
        Counters global = statsRepository.global();
        DashboardSummaryDto dto = new DashboardSummaryDto();
        dto.setTotalTransactions(global.total());
        dto.setFraudCount(global.fraud());
        dto.setLegitimateCount(global.total() - global.fraud());
        dto.setFraudRate(fraudRate(global));
        dto.setTotalAmount(global.amount());
        dto.setRecentCount(0); // le dataset n'a pas de dates
        dto.setDemoMode(false);
        return dto;
    }

    /** Volume par moment de la journée : le dataset n'a pas de dates, donc pas d'évolution par jour. */
    public List<TrendDataDto> getTrends(String period) {
        if (transactionService.isDemoMode()) {
            return demoDataGenerator.generateTrends(period);
        }
        Map<String, Counters> times = statsRepository.group(StatsRepository.TIME_OF_DAY);
        return TIMES_OF_DAY.entrySet().stream()
                .filter(e -> times.containsKey(e.getKey()))
                .map(e -> new TrendDataDto(e.getValue(),
                        times.get(e.getKey()).total(), times.get(e.getKey()).fraud()))
                .toList();
    }

    public FraudDistributionDto getFraudDistribution() {
        if (transactionService.isDemoMode()) {
            return demoDataGenerator.generateFraudDistribution();
        }
        Counters global = statsRepository.global();
        FraudDistributionDto dto = new FraudDistributionDto();
        dto.setFraudCount(global.fraud());
        dto.setLegitimateCount(global.total() - global.fraud());
        dto.setUnknownCount(0);
        dto.setFraudRate(fraudRate(global));
        dto.setDemoMode(false);
        return dto;
    }

    private static double fraudRate(Counters c) {
        return c.total() > 0 ? (double) c.fraud() / c.total() * 100.0 : 0.0;
    }
}
