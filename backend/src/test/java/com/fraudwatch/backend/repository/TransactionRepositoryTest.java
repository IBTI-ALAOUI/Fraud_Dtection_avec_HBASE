package com.fraudwatch.backend.repository;

import com.fraudwatch.backend.dto.TransactionFilterDto;
import org.apache.hadoop.hbase.client.Scan;
import org.apache.hadoop.hbase.util.Bytes;
import org.junit.jupiter.api.Test;

import java.math.RoundingMode;

import static org.junit.jupiter.api.Assertions.*;

class TransactionRepositoryTest {

    /** Clés relevées dans HBase : le sel doit être le même qu'en Python, sinon rien n'est trouvé. */
    @Test
    void transactionKey_matchesTheKeysWrittenByTheImportScript() {
        assertEquals("0_TXN_0_0000001", TransactionKeys.transaction("TXN_0_0000001"));
        assertEquals("9_TXN_0_0000006", TransactionKeys.transaction("TXN_0_0000006"));
        assertEquals("1_TXN_0_0000292", TransactionKeys.transaction("TXN_0_0000292"));
    }

    @Test
    void amount_isPaddedInCents() {
        assertEquals("000000026357", TransactionKeys.amount(263.57, RoundingMode.CEILING));
        assertEquals("999999999999", TransactionKeys.amount(1e15, RoundingMode.FLOOR));
        assertEquals("TXN_0_0000001", TransactionKeys.transactionIdOf("000000026357_TXN_0_0000001"));
    }

    @Test
    void indexScan_ascending_staysWithinTheAmounts() {
        Scan scan = TransactionRepository.indexScan("3_1_", filter(10.0, 20.0, null), false, 21);

        assertFalse(scan.isReversed());
        assertEquals("3_1_000000001000", Bytes.toString(scan.getStartRow()));
        assertEquals("3_1_000000002000~", Bytes.toString(scan.getStopRow()));
        assertTrue(scan.includeStartRow());
    }

    @Test
    void indexScan_descending_resumesAfterTheCursor() {
        Scan scan = TransactionRepository.indexScan("3_1_", filter(10.0, null, "000000001500_TXN_A"), true, 21);

        assertTrue(scan.isReversed());
        assertEquals("3_1_000000001500_TXN_A", Bytes.toString(scan.getStartRow()));
        assertFalse(scan.includeStartRow());
        assertEquals("3_1_000000001000", Bytes.toString(scan.getStopRow()));
        assertTrue(scan.includeStopRow());
    }

    @Test
    void indexScan_isEmpty_whenNothingCanMatch() {
        assertNull(TransactionRepository.indexScan("3_1_", filter(10.0, 20.0, "000000009900_TXN_A"), true, 21));
        assertNull(TransactionRepository.indexScan("3_1_", filter(10.001, 10.002, null), false, 21));
    }

    private static TransactionFilterDto filter(Double min, Double max, String cursor) {
        TransactionFilterDto filter = new TransactionFilterDto();
        filter.setMinAmt(min);
        filter.setMaxAmt(max);
        filter.setCursor(cursor);
        return filter;
    }
}
