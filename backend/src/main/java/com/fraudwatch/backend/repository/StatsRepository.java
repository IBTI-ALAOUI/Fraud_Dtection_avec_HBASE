package com.fraudwatch.backend.repository;

import org.apache.hadoop.hbase.TableName;
import org.apache.hadoop.hbase.client.*;
import org.apache.hadoop.hbase.util.Bytes;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Table `stats` : compteurs calculés au chargement, car HBase ne sait pas agréger 15 M de lignes
 * à la demande. Clés : global, seg#…, bin#…, time#…
 */
@Repository
public class StatsRepository {

    public static final String SEGMENT = "seg#";
    public static final String AMOUNT_BIN = "bin#";
    public static final String TIME_OF_DAY = "time#";

    private static final TableName TABLE = TableName.valueOf("stats");

    private final Connection connection;

    public StatsRepository(Connection connection) {
        this.connection = connection;
    }

    public record Counters(long total, long fraud, double amount) {}

    public Counters global() {
        try (Table table = connection.getTable(TABLE)) {
            Result row = table.get(new Get(Bytes.toBytes("global")));
            return new Counters(HBaseRow.number(row, "c", "total"),
                    HBaseRow.number(row, "c", "fraud_1"),
                    HBaseRow.number(row, "c", "amount_cents") / 100.0);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** Compteurs d'un groupe, par nom sans préfixe (ex. "C_new"). */
    public Map<String, Counters> group(String prefix) {
        Map<String, Counters> groups = new LinkedHashMap<>();
        Scan scan = new Scan().setRowPrefixFilter(Bytes.toBytes(prefix));
        try (Table table = connection.getTable(TABLE); ResultScanner rows = table.getScanner(scan)) {
            for (Result row : rows) {
                groups.put(Bytes.toString(row.getRow()).substring(prefix.length()),
                        new Counters(HBaseRow.number(row, "c", "total"), HBaseRow.number(row, "c", "fraud"), 0.0));
            }
            return groups;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
