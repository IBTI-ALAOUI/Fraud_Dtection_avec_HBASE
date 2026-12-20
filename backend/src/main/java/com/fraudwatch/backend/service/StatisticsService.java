package com.fraudwatch.backend.service;

import com.fraudwatch.backend.dto.AmountBinStatsDto;
import com.fraudwatch.backend.dto.SegmentStatsDto;
import com.fraudwatch.backend.repository.StatsRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

/** Statistiques du dashboard, lues directement dans les compteurs de la table `stats`. */
@Service
public class StatisticsService {

    private static final List<String> BIN_ORDER = List.of("low", "medium", "high", "very_high");

    private final StatsRepository statsRepository;

    public StatisticsService(StatsRepository statsRepository) {
        this.statsRepository = statsRepository;
    }

    public List<SegmentStatsDto> getSegmentStats() {
        return statsRepository.group(StatsRepository.SEGMENT).entrySet().stream()
                .map(e -> new SegmentStatsDto(e.getKey(), e.getValue().total(), e.getValue().fraud()))
                .sorted(Comparator.comparingLong(SegmentStatsDto::getTotalCount).reversed())
                .toList();
    }

    public List<AmountBinStatsDto> getAmountBinStats() {
        return statsRepository.group(StatsRepository.AMOUNT_BIN).entrySet().stream()
                .sorted(Comparator.comparingInt(e -> BIN_ORDER.indexOf(e.getKey())))
                .map(e -> new AmountBinStatsDto(e.getKey(), e.getValue().total(), e.getValue().fraud()))
                .toList();
    }
}
