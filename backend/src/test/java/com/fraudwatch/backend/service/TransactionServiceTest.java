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
import com.fraudwatch.backend.repository.StatsRepository.Counters;
import com.fraudwatch.backend.repository.TransactionRepository;
import com.fraudwatch.backend.repository.TransactionRepository.TransactionSlice;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock private TransactionRepository transactionRepository;
    @Mock private TransactionMapper transactionMapper;
    @Mock private DemoDataGenerator demoDataGenerator;
    @Mock private StatsRepository statsRepository;

    private TransactionService service;

    @BeforeEach
    void setUp() {
        service = new TransactionService(transactionRepository, transactionMapper, demoDataGenerator, statsRepository);
        ReflectionTestUtils.setField(service, "demoModeEnabled", true);
        ReflectionTestUtils.setField(service, "maxPageSize", 100);
    }

    @Test
    void getTransactions_returnsDemoData_whenDemoModeActive() {
        when(statsRepository.global()).thenReturn(new Counters(0, 0, 0));

        Transaction t = new Transaction();
        t.setTransactionId("TXN_DEMO_0000001");
        t.setTransactionAmount(150.0);
        t.setIsFraud(0);

        var demoPage = new PageImpl<>(List.of(t), PageRequest.of(0, 20), 1);
        when(demoDataGenerator.pageTransactions(any(), any())).thenReturn(demoPage);

        TransactionDto dto = new TransactionDto();
        dto.setTransactionId("TXN_DEMO_0000001");
        when(transactionMapper.toDto(t)).thenReturn(dto);

        PagedResponseDto<TransactionDto> result = service.getTransactions(new TransactionFilterDto());

        assertTrue(result.isDemoMode());
        assertEquals(1, result.getContent().size());
        verify(transactionRepository, never()).findWithFilters(any());
    }

    @Test
    void getTransactions_returnsRepoData_whenDemoModeInactive() {
        when(statsRepository.global()).thenReturn(new Counters(100, 10, 0));

        Transaction t = new Transaction();
        t.setTransactionId("TXN_0_0000001");
        var slice = new TransactionSlice(List.of(t), "000000010000_TXN_0_0000001");
        when(transactionRepository.findWithFilters(any())).thenReturn(slice);

        TransactionDto dto = new TransactionDto();
        dto.setTransactionId("TXN_0_0000001");
        when(transactionMapper.toDto(t)).thenReturn(dto);

        PagedResponseDto<TransactionDto> result = service.getTransactions(new TransactionFilterDto());

        assertFalse(result.isDemoMode());
        assertEquals(1, result.getContent().size());
        assertEquals(100, result.getTotalElements());
        assertEquals(5, result.getTotalPages());
        assertEquals("000000010000_TXN_0_0000001", result.getNextCursor());
        verify(demoDataGenerator, never()).pageTransactions(any(), any());
    }

    @Test
    void getById_throwsResourceNotFoundException_whenNotFound() {
        when(statsRepository.global()).thenReturn(new Counters(100, 10, 0));
        when(transactionRepository.findByTransactionId("TXN_UNKNOWN")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getById("TXN_UNKNOWN"));
    }

    @Test
    void getById_returnsDemoTransaction_whenDemoModeActive() {
        when(statsRepository.global()).thenReturn(new Counters(0, 0, 0));

        Transaction t = new Transaction();
        t.setId("demo-1");
        t.setTransactionId("TXN_DEMO_0000001");
        when(demoDataGenerator.getDemoTransactions()).thenReturn(List.of(t));

        TransactionDetailDto detailDto = new TransactionDetailDto();
        detailDto.setTransactionId("TXN_DEMO_0000001");
        when(transactionMapper.toDetailDto(t)).thenReturn(detailDto);

        TransactionDetailDto result = service.getById("TXN_DEMO_0000001");

        assertNotNull(result);
        assertTrue(result.isDemoMode());
        assertEquals("TXN_DEMO_0000001", result.getTransactionId());
    }

    @Test
    void getTransactions_throwsInvalidFilterException_whenSizeExceedsMax() {
        ReflectionTestUtils.setField(service, "isDemoActive", false);

        TransactionFilterDto filter = new TransactionFilterDto();
        filter.setSize(200);

        assertThrows(InvalidFilterException.class, () -> service.getTransactions(filter));
    }

    @Test
    void getTransactions_filterByIsFraud_passesThroughToRepository() {
        when(statsRepository.global()).thenReturn(new Counters(100, 10, 0));

        Transaction t = new Transaction();
        t.setTransactionId("TXN_0_0000002");
        t.setIsFraud(1);
        var slice = new TransactionSlice(List.of(t), "000000010000_TXN_0_0000001");

        when(transactionRepository.findWithFilters(
                argThat(f -> f != null && Integer.valueOf(1).equals(f.getIsFraud()))))
                .thenReturn(slice);

        TransactionDto dto = new TransactionDto();
        dto.setTransactionId("TXN_0_0000002");
        when(transactionMapper.toDto(t)).thenReturn(dto);

        TransactionFilterDto filter = new TransactionFilterDto();
        filter.setIsFraud(1);

        PagedResponseDto<TransactionDto> result = service.getTransactions(filter);

        assertEquals(1, result.getContent().size());
        assertEquals("TXN_0_0000002", result.getContent().get(0).getTransactionId());
        assertEquals(10, result.getTotalElements());
    }

    @Test
    void getTransactions_totalIsUnknown_whenFilteredByAmount() {
        ReflectionTestUtils.setField(service, "isDemoActive", false);
        when(transactionRepository.findWithFilters(any())).thenReturn(new TransactionSlice(List.of(), null));

        TransactionFilterDto filter = new TransactionFilterDto();
        filter.setMinAmt(500.0);

        assertEquals(-1, service.getTransactions(filter).getTotalElements());
    }

    @Test
    void getTransactions_rejectsPageWithoutCursorAndMalformedCursor() {
        ReflectionTestUtils.setField(service, "isDemoActive", false);

        TransactionFilterDto page = new TransactionFilterDto();
        page.setPage(2);
        assertThrows(InvalidFilterException.class, () -> service.getTransactions(page));

        TransactionFilterDto cursor = new TransactionFilterDto();
        cursor.setCursor("abc");
        assertThrows(InvalidFilterException.class, () -> service.getTransactions(cursor));
    }

    @Test
    void isDemoMode_recoversWhenHBaseComesBack() {
        when(statsRepository.global())
                .thenThrow(new UncheckedIOException(new IOException("down")))
                .thenReturn(new Counters(100, 10, 0));

        assertTrue(service.isDemoMode());
        assertFalse(service.isDemoMode());
    }

    @Test
    void isDemoMode_doesNotRetryHBaseOnEachRequest() {
        ReflectionTestUtils.setField(service, "demoModeEnabled", true);
        ReflectionTestUtils.setField(service, "demoRetryMs", 60_000L);
        when(statsRepository.global()).thenThrow(new java.io.UncheckedIOException(new java.io.IOException("down")));

        assertTrue(service.isDemoMode());
        assertTrue(service.isDemoMode());

        verify(statsRepository, times(1)).global();
    }
}
