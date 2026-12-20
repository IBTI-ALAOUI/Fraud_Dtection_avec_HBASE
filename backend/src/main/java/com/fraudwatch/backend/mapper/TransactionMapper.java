package com.fraudwatch.backend.mapper;

import com.fraudwatch.backend.document.Transaction;
import com.fraudwatch.backend.dto.TransactionDetailDto;
import com.fraudwatch.backend.dto.TransactionDto;
import org.springframework.stereotype.Component;

@Component
public class TransactionMapper {

    public TransactionDto toDto(Transaction t) {
        if (t == null) return null;
        TransactionDto dto = new TransactionDto();
        dto.setId(t.getId());
        dto.setTransactionId(t.getTransactionId());
        dto.setCustomerId(t.getCustomerId());
        dto.setSegment(t.getSegment());
        dto.setCustomerType(t.getCustomerType());
        dto.setIsFraud(t.getIsFraud());
        dto.setTransactionAmt(t.getTransactionAmount());
        dto.setTransactionAmountBin(t.getTransactionAmountBin());
        dto.setAvgAmountDeviationSigma(t.getAvgAmountDeviationSigma());
        dto.setTimestamp(t.getTimestamp());
        return dto;
    }

    public TransactionDetailDto toDetailDto(Transaction t) {
        if (t == null) return null;
        TransactionDetailDto dto = new TransactionDetailDto();
        dto.setId(t.getId());
        dto.setTransactionId(t.getTransactionId());
        dto.setCustomerId(t.getCustomerId());
        dto.setSegment(t.getSegment());
        dto.setCustomerType(t.getCustomerType());
        dto.setIsFraud(t.getIsFraud());
        dto.setTransactionAmt(t.getTransactionAmount());
        dto.setTransactionAmountBin(t.getTransactionAmountBin());
        dto.setAvgAmountDeviationSigma(t.getAvgAmountDeviationSigma());
        dto.setTimestamp(t.getTimestamp());
        return dto;
    }
}
