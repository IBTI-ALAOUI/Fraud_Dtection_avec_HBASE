package com.fraudwatch.backend.repository;

import com.fraudwatch.backend.document.Transaction;
import com.fraudwatch.backend.dto.TransactionFilterDto;
import org.apache.hadoop.hbase.TableName;
import org.apache.hadoop.hbase.client.*;
import org.apache.hadoop.hbase.filter.KeyOnlyFilter;
import org.apache.hadoop.hbase.util.Bytes;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.RoundingMode;
import java.util.*;

@Repository
public class TransactionRepository {

    private static final TableName TRANSACTIONS = TableName.valueOf("transactions");
    private static final TableName INDEX = TableName.valueOf("tx_index");
    private static final byte[] FAMILY = Bytes.toBytes("t");
    private static final int EXPORT_LIMIT = 10_000;
    private static final int MAX_CACHING = 1_000;

    private final Connection connection;

    public TransactionRepository(Connection connection) {
        this.connection = connection;
    }

    /** nextCursor est null sur la dernière page. */
    public record TransactionSlice(List<Transaction> content, String nextCursor) {}

    public Optional<Transaction> findByTransactionId(String transactionId) {
        return findAllById(List.of(transactionId)).stream().findFirst();
    }

    public TransactionSlice findWithFilters(TransactionFilterDto filter) {
        return find(filter, filter.getSize());
    }

    public List<Transaction> findForExport(TransactionFilterDto filter) {
        return find(filter, EXPORT_LIMIT).content();
    }

    private TransactionSlice find(TransactionFilterDto filter, int size) {
        if (filter.getTransactionId() != null && !filter.getTransactionId().isBlank()) {
            return new TransactionSlice(findByTransactionId(filter.getTransactionId().trim())
                    .filter(t -> matches(t, filter)).stream().toList(), null);
        }
        // une ligne de plus que demandé, pour savoir s'il reste une page
        List<String> suffixes = scanIndex(filter, size + 1);
        boolean hasNext = suffixes.size() > size;
        List<String> page = hasNext ? suffixes.subList(0, size) : suffixes;
        return new TransactionSlice(
                findAllById(page.stream().map(TransactionKeys::transactionIdOf).toList()),
                hasNext ? page.get(size - 1) : null);
    }

    /**
     * Fusionne les scans des 10 sels (et des deux statuts sans filtre de fraude) : chacun est déjà
     * trié par montant, donc on ne lit que les lignes de la page demandée.
     */
    private List<String> scanIndex(TransactionFilterDto filter, int limit) {
        boolean descending = !"ASC".equalsIgnoreCase(filter.getSortDir());
        Comparator<Head> order = Comparator.comparing(Head::suffix);
        PriorityQueue<Head> heads = new PriorityQueue<>(descending ? order.reversed() : order);
        List<ResultScanner> scanners = new ArrayList<>();

        try (Table table = connection.getTable(INDEX)) {
            try {
                for (int fraud = 0; fraud <= 1; fraud++) {
                    if (filter.getIsFraud() != null && filter.getIsFraud() != fraud) continue;
                    for (int salt = 0; salt < TransactionKeys.SALTS; salt++) {
                        Scan scan = indexScan(TransactionKeys.indexPrefix(salt, fraud), filter, descending, limit);
                        if (scan == null) return List.of();
                        ResultScanner scanner = table.getScanner(scan);
                        scanners.add(scanner);
                        advance(scanner, heads);
                    }
                }
                List<String> suffixes = new ArrayList<>();
                while (suffixes.size() < limit && !heads.isEmpty()) {
                    Head head = heads.poll();
                    suffixes.add(head.suffix());
                    advance(head.scanner(), heads);
                }
                return suffixes;
            } finally {
                scanners.forEach(ResultScanner::close);
            }
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private record Head(String suffix, ResultScanner scanner) {}

    private static void advance(ResultScanner scanner, PriorityQueue<Head> heads) throws IOException {
        Result row = scanner.next();
        if (row != null) {
            heads.add(new Head(Bytes.toString(row.getRow()).substring(TransactionKeys.PREFIX_LENGTH), scanner));
        }
    }

    /** null si aucun montant ne peut correspondre. */
    static Scan indexScan(String prefix, TransactionFilterDto filter, boolean descending, int limit) {
        // '~' est après les chiffres et '_' : borne haute exclue, qui garde tout le montant max
        String low = filter.getMinAmt() == null ? "" : TransactionKeys.amount(filter.getMinAmt(), RoundingMode.CEILING);
        String high = (filter.getMaxAmt() == null ? ""
                : TransactionKeys.amount(filter.getMaxAmt(), RoundingMode.FLOOR)) + "~";
        String cursor = filter.getCursor();
        boolean cursorInRange = cursor != null && cursor.compareTo(low) >= 0 && cursor.compareTo(high) < 0;
        if (low.compareTo(high) >= 0 || (cursor != null && !cursorInRange)) return null;

        String start = cursor != null ? cursor : descending ? high : low;
        String stop = descending ? low : high;
        return new Scan()
                .setReversed(descending)
                .withStartRow(Bytes.toBytes(prefix + start), cursor == null && !descending)
                .withStopRow(Bytes.toBytes(prefix + stop), descending)
                .setFilter(new KeyOnlyFilter())
                .setLimit(limit)
                .setCaching(Math.min(limit, MAX_CACHING));
    }

    private List<Transaction> findAllById(List<String> transactionIds) {
        List<Transaction> transactions = new ArrayList<>(transactionIds.size());
        try (Table table = connection.getTable(TRANSACTIONS)) {
            for (int from = 0; from < transactionIds.size(); from += MAX_CACHING) {
                List<Get> gets = transactionIds
                        .subList(from, Math.min(from + MAX_CACHING, transactionIds.size())).stream()
                        .map(id -> new Get(Bytes.toBytes(TransactionKeys.transaction(id))).addFamily(FAMILY))
                        .toList();
                for (Result row : table.get(gets)) {
                    if (!row.isEmpty()) transactions.add(toTransaction(row));
                }
            }
            return transactions;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static boolean matches(Transaction t, TransactionFilterDto filter) {
        return (filter.getIsFraud() == null || filter.getIsFraud().equals(t.getIsFraud()))
                && (filter.getMinAmt() == null || t.getTransactionAmount() >= filter.getMinAmt())
                && (filter.getMaxAmt() == null || t.getTransactionAmount() <= filter.getMaxAmt());
    }

    private static Transaction toTransaction(Result row) {
        Transaction t = new Transaction();
        t.setId(text(row, "transaction_id"));
        t.setTransactionId(text(row, "transaction_id"));
        t.setCustomerId(text(row, "customer_id"));
        t.setSegment(text(row, "segment"));
        t.setCustomerType(text(row, "customer_type"));
        t.setIsFraud(Integer.valueOf(text(row, "is_fraud")));
        t.setTransactionAmount(Double.valueOf(text(row, "transaction_amount")));
        t.setTransactionAmountBin(text(row, "transaction_amount_bin"));
        String sigma = text(row, "avg_amount_deviation_sigma");
        t.setAvgAmountDeviationSigma(sigma == null ? null : Double.valueOf(sigma));
        return t;
    }

    private static String text(Result row, String column) {
        return HBaseRow.text(row, "t", column);
    }
}
