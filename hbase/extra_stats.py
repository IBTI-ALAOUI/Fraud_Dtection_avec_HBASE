"""
Complète la table `stats` après bulk_load.py, à partir du parquet (mêmes données que le CSV) :
  - time#<moment de la journée> : c:total, c:fraud   (le dataset n'a pas de dates)
  - global : c:amount_cents, somme des montants en centimes

    python hbase/extra_stats.py
"""
import os
import sys
from collections import Counter

import happybase
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq

PARQUET = os.path.join(os.path.dirname(__file__), "..", "credit_card_fraud.parquet")

total, fraud, cents, rows = Counter(), Counter(), 0, 0
for batch in pq.ParquetFile(PARQUET).iter_batches(
        1_000_000, columns=["time_of_transaction", "is_fraud", "transaction_amount"]):
    t = pa.Table.from_batches([batch])
    t = t.set_column(1, "is_fraud", pc.cast(t["is_fraud"], pa.int64()))
    rows += t.num_rows
    amounts = pc.round(pc.multiply(pc.cast(t["transaction_amount"], pa.float64()), 100))
    cents += pc.sum(pc.cast(amounts, pa.int64())).as_py()
    for r in t.group_by("time_of_transaction").aggregate([("is_fraud", "sum"), ("is_fraud", "count")]).to_pylist():
        total[r["time_of_transaction"]] += r["is_fraud_count"]
        fraud[r["time_of_transaction"]] += r["is_fraud_sum"]

stats = happybase.Connection("localhost", 9090, timeout=60000).table("stats")
loaded = int(stats.row(b"global").get(b"c:total", b"0"))
if loaded != rows:
    sys.exit(f"HBase contient {loaded:,} lignes et le parquet {rows:,} : rien n'a été écrit.")

stats.put(b"global", {b"c:amount_cents": str(cents).encode()})
for name in total:
    stats.put(f"time#{name}".encode(), {b"c:total": str(total[name]).encode(),
                                        b"c:fraud": str(fraud[name]).encode()})
    print(f"{name:22s} {total[name]:>11,} {fraud[name]:>9,}")
print(f"montant total : {cents / 100:,.2f}")
