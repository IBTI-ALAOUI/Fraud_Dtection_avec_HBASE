package com.fraudwatch.backend.repository;

import org.apache.hadoop.hbase.client.Result;
import org.apache.hadoop.hbase.util.Bytes;

/** Toutes les valeurs sont stockées en texte (voir hbase/bulk_load.py). */
final class HBaseRow {

    private HBaseRow() {}

    static String text(Result row, String family, String column) {
        byte[] value = row.getValue(Bytes.toBytes(family), Bytes.toBytes(column));
        return value == null ? null : Bytes.toString(value);
    }

    static long number(Result row, String family, String column) {
        String value = text(row, family, column);
        return value == null ? 0L : Long.parseLong(value);
    }
}
