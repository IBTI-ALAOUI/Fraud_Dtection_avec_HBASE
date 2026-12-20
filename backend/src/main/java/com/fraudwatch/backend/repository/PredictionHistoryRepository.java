package com.fraudwatch.backend.repository;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fraudwatch.backend.document.PredictionHistory;
import org.apache.hadoop.hbase.TableName;
import org.apache.hadoop.hbase.client.*;
import org.apache.hadoop.hbase.util.Bytes;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Table `prediction_history`. La clé commence par (Long.MAX_VALUE - date) : un simple scan
 * renvoie donc les prédictions de la plus récente à la plus ancienne.
 */
@Repository
public class PredictionHistoryRepository {

    private static final TableName TABLE = TableName.valueOf("prediction_history");
    private static final byte[] FAMILY = Bytes.toBytes("p");
    private static final byte[] JSON = Bytes.toBytes("json");
    private static final byte[] IS_FRAUD = Bytes.toBytes("is_fraud");

    private final Connection connection;
    private final ObjectMapper mapper;

    public PredictionHistoryRepository(Connection connection, ObjectMapper mapper) {
        this.connection = connection;
        this.mapper = mapper;
    }

    public PredictionHistory save(PredictionHistory h) {
        h.setId(String.format("%019d_%s", Long.MAX_VALUE - h.getCreatedAt().toEpochMilli(),
                UUID.randomUUID().toString().substring(0, 8)));
        try (Table table = connection.getTable(TABLE)) {
            table.put(new Put(Bytes.toBytes(h.getId()))
                    .addColumn(FAMILY, JSON, mapper.writeValueAsBytes(h))
                    .addColumn(FAMILY, IS_FRAUD, Bytes.toBytes(String.valueOf(h.getIsFraud()))));
            return h;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public List<PredictionHistory> findRecent(int skip, int limit) {
        List<PredictionHistory> page = new ArrayList<>();
        try (Table table = connection.getTable(TABLE);
             ResultScanner rows = table.getScanner(new Scan().addColumn(FAMILY, JSON).setLimit(skip + limit))) {
            int index = 0;
            for (Result row : rows) {
                if (index++ >= skip) page.add(mapper.readValue(row.value(), PredictionHistory.class));
            }
            return page;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public record Counts(long total, long frauds, long legitimes) {}

    /** Parcourt la table : elle ne contient que les prédictions faites depuis l'interface. */
    public Counts count() {
        long total = 0, frauds = 0, legitimes = 0;
        try (Table table = connection.getTable(TABLE);
             ResultScanner rows = table.getScanner(new Scan().addColumn(FAMILY, IS_FRAUD))) {
            for (Result row : rows) {
                total++;
                // -1 : le service ML ne répondait pas, ni fraude ni légitime
                switch (Bytes.toString(row.value())) {
                    case "1" -> frauds++;
                    case "0" -> legitimes++;
                    default -> { }
                }
            }
            return new Counts(total, frauds, legitimes);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    public void deleteAll() {
        List<Delete> deletes = new ArrayList<>();
        try (Table table = connection.getTable(TABLE)) {
            try (ResultScanner rows = table.getScanner(new Scan().addColumn(FAMILY, IS_FRAUD))) {
                for (Result row : rows) deletes.add(new Delete(row.getRow()));
            }
            table.delete(deletes);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
