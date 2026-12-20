package com.fraudwatch.backend.service;

import com.fraudwatch.backend.dto.MonitoringStatusDto;
import com.fraudwatch.backend.repository.StatsRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class MonitoringService {

    private static final Logger log = LoggerFactory.getLogger(MonitoringService.class);

    private final StatsRepository statsRepository;
    private final TransactionService transactionService;
    private final Instant startTime;

    public MonitoringService(StatsRepository statsRepository, TransactionService transactionService) {
        this.statsRepository = statsRepository;
        this.transactionService = transactionService;
        this.startTime = Instant.now();
    }

    public MonitoringStatusDto getStatus() {
        long start = System.currentTimeMillis();
        MonitoringStatusDto dto = new MonitoringStatusDto();

        boolean connected = false;
        long documentCount = 0L;

        try {
            // Un seul Get : sert à la fois de ping et de comptage
            documentCount = statsRepository.global().total();
            connected = true;
        } catch (Exception e) {
            log.warn("HBase status check failed: {}", e.getMessage());
        }

        long responseTimeMs = System.currentTimeMillis() - start;

        dto.setDbConnected(connected);
        dto.setDocumentCount(documentCount);
        dto.setLastImportDate(null); // non enregistrée dans HBase
        dto.setLastRefresh(Instant.now());
        dto.setResponseTimeMs(responseTimeMs);
        dto.setDemoMode(transactionService.isDemoMode());

        return dto;
    }
}
