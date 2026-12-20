package com.fraudwatch.backend.repository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.zip.CRC32;

/**
 * Clés de ligne, identiques à celles de hbase/import_to_hbase.py :
 *   transactions : {sel}_{transaction_id}
 *   tx_index     : {sel}_{is_fraud}_{montant en centimes sur 12 chiffres}_{transaction_id}
 * Le sel (0 à 9) répartit les lignes sur les 10 régions.
 */
final class TransactionKeys {

    static final int SALTS = 10;
    /** Longueur de "{sel}_{is_fraud}_" ; la suite de la clé donne l'ordre par montant. */
    static final int PREFIX_LENGTH = 4;
    private static final int AMOUNT_DIGITS = 12;
    private static final BigDecimal MAX_CENTS = BigDecimal.TEN.pow(AMOUNT_DIGITS).subtract(BigDecimal.ONE);

    private TransactionKeys() {}

    static String transaction(String transactionId) {
        CRC32 crc = new CRC32();
        crc.update(transactionId.getBytes(StandardCharsets.UTF_8));
        return crc.getValue() % SALTS + "_" + transactionId;
    }

    static String indexPrefix(int salt, int isFraud) {
        return salt + "_" + isFraud + "_";
    }

    static String amount(double amount, RoundingMode rounding) {
        BigDecimal cents = BigDecimal.valueOf(amount).movePointRight(2).setScale(0, rounding).min(MAX_CENTS);
        return String.format("%0" + AMOUNT_DIGITS + "d", cents.longValueExact());
    }

    /** "{montant}_{transaction_id}" vers "{transaction_id}" */
    static String transactionIdOf(String suffix) {
        return suffix.substring(AMOUNT_DIGITS + 1);
    }
}
