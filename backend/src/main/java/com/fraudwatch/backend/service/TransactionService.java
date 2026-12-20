package com.fraudwatch.backend.service;

import com.fraudwatch.backend.config.DemoDataGenerator;
import com.fraudwatch.backend.document.Transaction;
import com.fraudwatch.backend.dto.PagedResponseDto;
import com.fraudwatch.backend.dto.TransactionDetailDto;
import com.fraudwatch.backend.dto.TransactionDto;
import com.fraudwatch.backend.dto.TransactionFilterDto;
import com.fraudwatch.backend.exception.InvalidFilterException;
import com.fraudwatch.backend.exception.ResourceNotFoundException;
import com.fraudwatch.backend.mapper.TransactionMapper;
import com.fraudwatch.backend.repository.StatsRepository;
import com.fraudwatch.backend.repository.TransactionRepository;
import com.fraudwatch.backend.repository.TransactionRepository.TransactionSlice;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private static final Logger log = LoggerFactory.getLogger(TransactionService.class);
    private static final Pattern CURSOR = Pattern.compile("\\d{12}_\\w+");

    private final TransactionRepository transactionRepository;
    private final TransactionMapper transactionMapper;
    private final DemoDataGenerator demoDataGenerator;
    private final StatsRepository statsRepository;

    @Value("${app.demo-mode.enabled:false}")
    private boolean demoModeEnabled;

    @Value("${app.pagination.max-size:100}")
    private int maxPageSize;

    /** Délai avant de réessayer HBase après un échec : chaque essai bloque une requête près de 30 s. */
    @Value("${app.demo-mode.retry-ms:30000}")
    private long demoRetryMs;

    private volatile Boolean isDemoActive = null;
    private long retryHBaseAt = 0;

    public TransactionService(TransactionRepository transactionRepository,
                               TransactionMapper transactionMapper,
                               DemoDataGenerator demoDataGenerator,
                               StatsRepository statsRepository) {
        this.transactionRepository = transactionRepository;
        this.transactionMapper = transactionMapper;
        this.demoDataGenerator = demoDataGenerator;
        this.statsRepository = statsRepository;
    }

    public PagedResponseDto<TransactionDto> getTransactions(TransactionFilterDto filter) {
        validateFilter(filter);

        if (isDemoMode()) {
            PageRequest pageable = PageRequest.of(filter.getPage(), filter.getSize());
            Page<Transaction> demoPage = demoDataGenerator.pageTransactions(filter, pageable);
            List<TransactionDto> content = demoPage.getContent().stream()
                    .map(t -> {
                        TransactionDto dto = transactionMapper.toDto(t);
                        dto.setDemoMode(true);
                        return dto;
                    })
                    .collect(Collectors.toList());
            return new PagedResponseDto<>(content,
                    demoPage.getNumber(), demoPage.getSize(),
                    demoPage.getTotalElements(), demoPage.getTotalPages(), true);
        }

        if (filter.getPage() > 0 && filter.getCursor() == null)
            throw new InvalidFilterException("Use 'cursor' (nextCursor of the previous page) to read page > 0");

        TransactionSlice slice = transactionRepository.findWithFilters(filter);
        List<TransactionDto> content = slice.content().stream()
                .map(transactionMapper::toDto)
                .collect(Collectors.toList());
        long total = countMatching(filter, content.size());
        int totalPages = total < 0 ? -1 : (int) ((total + filter.getSize() - 1) / filter.getSize());
        PagedResponseDto<TransactionDto> response = new PagedResponseDto<>(content,
                filter.getPage(), filter.getSize(), total, totalPages, false);
        response.setNextCursor(slice.nextCursor());
        return response;
    }

    /** Les compteurs de `stats` couvrent tout sauf le filtre par montant : -1 dans ce cas. */
    private long countMatching(TransactionFilterDto filter, int found) {
        if (filter.getTransactionId() != null && !filter.getTransactionId().isBlank()) return found;
        if (filter.getMinAmt() != null || filter.getMaxAmt() != null) return -1;
        StatsRepository.Counters global = statsRepository.global();
        if (filter.getIsFraud() == null) return global.total();
        return filter.getIsFraud() == 1 ? global.fraud() : global.total() - global.fraud();
    }

    /** transactionId est maintenant une String (ex: "TXN_0_0000001") */
    public TransactionDetailDto getById(String transactionId) {
        if (isDemoMode()) {
            Optional<Transaction> found = demoDataGenerator.getDemoTransactions().stream()
                    .filter(t -> transactionId.equals(t.getTransactionId()))
                    .findFirst();
            Transaction t = found.orElseThrow(() ->
                    new ResourceNotFoundException("Transaction not found: " + transactionId));
            TransactionDetailDto dto = transactionMapper.toDetailDto(t);
            dto.setDemoMode(true);
            return dto;
        }

        Transaction t = transactionRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        return transactionMapper.toDetailDto(t);
    }

    public List<Transaction> getForExport(TransactionFilterDto filter) {
        if (isDemoMode()) {
            return demoDataGenerator.getDemoTransactions().stream()
                    .filter(t -> {
                        if (filter.getMinAmt() != null && (t.getTransactionAmount() == null || t.getTransactionAmount() < filter.getMinAmt())) return false;
                        if (filter.getMaxAmt() != null && (t.getTransactionAmount() == null || t.getTransactionAmount() > filter.getMaxAmt())) return false;
                        if (filter.getIsFraud() != null && !filter.getIsFraud().equals(t.getIsFraud())) return false;
                        return true;
                    })
                    .limit(10000)
                    .collect(Collectors.toList());
        }
        return transactionRepository.findForExport(filter);
    }

    public boolean isDemoMode() {
        if (isDemoActive == null) {
            synchronized (this) {
                if (isDemoActive == null) {
                    if (!demoModeEnabled) {
                        isDemoActive = false;
                    } else if (System.currentTimeMillis() < retryHBaseAt) {
                        return true;
                    } else {
                        try {
                            isDemoActive = statsRepository.global().total() == 0;
                        } catch (Exception e) {
                            // Mémorisé un court instant seulement : les vraies données reviennent quand HBase répond
                            retryHBaseAt = System.currentTimeMillis() + demoRetryMs;
                            log.warn("HBase unavailable, serving demo data: {}", e.getMessage());
                            return true;
                        }
                    }
                }
            }
        }
        return isDemoActive;
    }

    public void resetDemoCache() {
        isDemoActive = null;
    }

    private void validateFilter(TransactionFilterDto filter) {
        if (filter.getPage() < 0) throw new InvalidFilterException("Page index must be >= 0");
        if (filter.getSize() < 1 || filter.getSize() > maxPageSize)
            throw new InvalidFilterException("Page size must be between 1 and " + maxPageSize);
        if (filter.getMinAmt() != null && filter.getMinAmt() < 0)
            throw new InvalidFilterException("minAmt must be >= 0");
        if (filter.getMaxAmt() != null && filter.getMinAmt() != null
                && filter.getMaxAmt() < filter.getMinAmt())
            throw new InvalidFilterException("maxAmt must be >= minAmt");
        if (filter.getIsFraud() != null && filter.getIsFraud() != 0 && filter.getIsFraud() != 1)
            throw new InvalidFilterException("isFraud must be 0 or 1");
        if (filter.getCursor() != null && !CURSOR.matcher(filter.getCursor()).matches())
            throw new InvalidFilterException("Invalid cursor");
    }
}
