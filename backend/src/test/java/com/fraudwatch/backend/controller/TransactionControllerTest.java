package com.fraudwatch.backend.controller;

import com.fraudwatch.backend.config.SecurityConfig;
import com.fraudwatch.backend.config.CorsConfig;
import com.fraudwatch.backend.dto.PagedResponseDto;
import com.fraudwatch.backend.dto.TransactionDetailDto;
import com.fraudwatch.backend.dto.TransactionDto;
import com.fraudwatch.backend.exception.GlobalExceptionHandler;
import com.fraudwatch.backend.exception.ResourceNotFoundException;
import com.fraudwatch.backend.service.TransactionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest({TransactionController.class, HealthController.class})
@Import({GlobalExceptionHandler.class, SecurityConfig.class, CorsConfig.class})
@WithMockUser
class TransactionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TransactionService transactionService;

    @Test
    void getTransactions_returns200_withValidParams() throws Exception {
        TransactionDto dto = new TransactionDto();
        dto.setTransactionId("TXN_0_0000001");
        dto.setTransactionAmt(100.0);

        PagedResponseDto<TransactionDto> paged = new PagedResponseDto<>(
                List.of(dto), 0, 20, 1L, 1, false);

        when(transactionService.getTransactions(any())).thenReturn(paged);

        mockMvc.perform(get("/api/transactions")
                        .param("page", "0")
                        .param("size", "20")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.page").value(0));
    }

    @Test
    void getTransactions_returns400_whenSizeExceedsMax() throws Exception {
        mockMvc.perform(get("/api/transactions")
                        .param("page", "0")
                        .param("size", "200")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void getTransactions_returns400_whenInvalidSortBy() throws Exception {
        mockMvc.perform(get("/api/transactions")
                        .param("sortBy", "invalidField")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getById_returns200_whenTransactionExists() throws Exception {
        TransactionDetailDto detail = new TransactionDetailDto();
        detail.setTransactionId("TXN_0_0000001");
        detail.setTransactionAmt(150.0);

        when(transactionService.getById("TXN_0_0000001")).thenReturn(detail);

        mockMvc.perform(get("/api/transactions/TXN_0_0000001")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transactionId").value("TXN_0_0000001"));
    }

    @Test
    void getById_returns404_whenTransactionNotFound() throws Exception {
        when(transactionService.getById("TXN_UNKNOWN"))
                .thenThrow(new ResourceNotFoundException("Transaction not found: TXN_UNKNOWN"));

        mockMvc.perform(get("/api/transactions/TXN_UNKNOWN")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void health_returns200() throws Exception {
        mockMvc.perform(get("/api/health")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
