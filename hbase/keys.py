"""Clés de ligne HBase. Même calcul que TransactionKeys.java dans le backend."""
import zlib

# colonnes de la famille t ; les autres vont dans la famille f
TX_COLS = {"transaction_id", "customer_id", "segment", "customer_type",
           "transaction_amount", "transaction_amount_bin",
           "avg_amount_deviation_sigma", "is_fraud"}
N_SALTS = 10          # doit correspondre aux SPLITS '1'..'9' des tables


def salt(tid):
    return zlib.crc32(tid.encode()) % N_SALTS


def tx_key(tid):
    return f"{salt(tid)}_{tid}".encode()


def idx_key(tid, fraud, amount):
    # montant en centimes sur 12 chiffres : ordre des clés = ordre numérique
    return f"{salt(tid)}_{fraud}_{int(round(amount * 100)):012d}_{tid}".encode()
