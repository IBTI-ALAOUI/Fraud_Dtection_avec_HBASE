"""
Chargement en masse de credit_card_fraud.csv (15 M de lignes) dans HBase avec ImportTsv.

    python hbase/bulk_load.py --test     # 10 000 lignes dans des tables temporaires
    python hbase/bulk_load.py            # tout le CSV, par tranches d'un million
    Relancer la même commande après une interruption reprend à la tranche suivante.

Les tables `transactions`, `tx_index` et `stats` doivent exister, et le conteneur
`hbase-java` doit tourner. Le CSV ne contient pas de dates.
"""
import argparse
import csv
import gzip
import itertools
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from collections import Counter, deque

import happybase

from keys import TX_COLS, idx_key, tx_key

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(HERE, "..", "credit_card_fraud.csv")
PROGRESS = os.path.join(HERE, "bulk_progress.json")
DOCKER = shutil.which("docker") or r"C:\Program Files\Docker\Docker\resources\bin\docker.exe"
CONTAINER = "hbase-java"
CHUNK = 1_000_000
MIN_FREE_GB = 8       # sur C:, là où grossit le disque de Docker (~0,6 Go par tranche)


def docker(cmd, stdin=None):
    r = subprocess.run([DOCKER, "exec", "-i", CONTAINER, "sh", "-c", cmd],
                       input=None if stdin is None else stdin, capture_output=True)
    if r.returncode:
        sys.exit(f"ÉCHEC : {cmd}\n{r.stderr.decode(errors='replace')[-3000:]}")
    return r.stdout.decode(errors="replace")


def send(local, remote):
    with open(local, "rb") as f:
        r = subprocess.run([DOCKER, "exec", "-i", CONTAINER, "sh", "-c", f"cat > {remote}"], stdin=f)
    if r.returncode:
        sys.exit("ÉCHEC de la copie vers le conteneur")


def shell(commands):
    out = docker("hbase shell -n", (commands + "\n").encode())
    if "ERROR" in out:
        sys.exit(out)
    return out


def load(tsv, columns, table):
    # Tout ce qui est temporaire est compressé : le disque virtuel de Docker grossit
    # à chaque écriture et ne rend pas la place à C: ensuite.
    docker("rm -rf /tmp/bulk && mkdir /tmp/bulk")
    send(tsv, "/tmp/bulk/data.tsv.gz")
    docker("HBASE_HEAPSIZE=1g hbase org.apache.hadoop.hbase.mapreduce.ImportTsv "
           "-Dimporttsv.skip.empty.columns=true -Dmapreduce.task.io.sort.mb=256 "
           "-Dmapreduce.map.output.compress=true "
           "-Dmapreduce.map.output.compress.codec=org.apache.hadoop.io.compress.DefaultCodec "
           f"-Dimporttsv.columns={columns} -Dimporttsv.bulk.output=file:///tmp/bulk/hfiles "
           f"-Dhadoop.tmp.dir=/tmp/bulk/tmp {table} file:///tmp/bulk/data.tsv.gz")
    docker("rm -rf /tmp/bulk/data.tsv.gz /tmp/bulk/tmp && chmod -R 777 /tmp/bulk/hfiles && "
           f"hbase org.apache.hadoop.hbase.tool.LoadIncrementalHFiles file:///tmp/bulk/hfiles {table}")
    docker("rm -rf /tmp/bulk")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--test", action="store_true")
    args = ap.parse_args()
    suffix = "_test" if args.test else ""
    tx_table, idx_table = "transactions" + suffix, "tx_index" + suffix
    chunk_size = 10_000 if args.test else CHUNK

    splits = "SPLITS => ['1','2','3','4','5','6','7','8','9']"
    family = lambda n: f"{{NAME => '{n}', COMPRESSION => 'GZ', DATA_BLOCK_ENCODING => 'FAST_DIFF'}}"
    if args.test:
        shell(f"create '{tx_table}', {family('t')}, {family('f')}, {splits}\n"
              f"create '{idx_table}', {family('i')}, {splits}")
    else:
        free = shutil.disk_usage("C:/").free / 1e9
        if free < MIN_FREE_GB:
            sys.exit(f"Seulement {free:.1f} Go libres sur C: (il en faut {MIN_FREE_GB}).")
        shell(f"alter '{tx_table}', {family('t')}, {family('f')}\nalter '{idx_table}', {family('i')}")

    done = {}
    if not args.test and os.path.exists(PROGRESS):
        with open(PROGRESS) as f:
            done = json.load(f)

    with open(CSV, newline="", encoding="utf-8") as src, tempfile.TemporaryDirectory(dir=HERE) as tmp:
        reader = csv.reader(src)
        cols = next(reader)
        pos = {c: i for i, c in enumerate(cols)}
        tx_columns = "HBASE_ROW_KEY," + ",".join(f"{'t' if c in TX_COLS else 'f'}:{c}" for c in cols)
        tx_tsv, idx_tsv = os.path.join(tmp, "tx.tsv.gz"), os.path.join(tmp, "idx.tsv.gz")
        for n in itertools.count():
            if str(n) in done:  # avance dans le fichier sans découper les lignes
                deque(itertools.islice(src, chunk_size), maxlen=0)
                continue
            t0 = time.time()
            cnt = Counter()
            # ligne par ligne : garder un million de lignes en mémoire prend 3,5 Go
            with gzip.open(tx_tsv, "wb", 1) as ftx, gzip.open(idx_tsv, "wb", 1) as fidx:
                for r in itertools.islice(reader, chunk_size):
                    tid, fraud = r[pos["transaction_id"]], int(r[pos["is_fraud"]])
                    amount = r[pos["transaction_amount"]]
                    ftx.write(tx_key(tid) + b"\t" + "\t".join(r).encode() + b"\n")
                    fidx.write(idx_key(tid, fraud, float(amount)) + f"\t{tid}\t{amount}\n".encode())
                    for name in ("global", f"seg#{r[pos['segment']]}", f"bin#{r[pos['transaction_amount_bin']]}"):
                        cnt[f"{name}|total"] += 1
                        cnt[f"{name}|fraud"] += fraud
            n_rows = cnt["global|total"]
            if not n_rows:
                break
            load(tx_tsv, tx_columns, tx_table)
            load(idx_tsv, "HBASE_ROW_KEY,i:tid,i:amt", idx_table)
            done[str(n)] = cnt
            if not args.test:
                with open(PROGRESS, "w") as f:
                    json.dump(done, f)
            print(f"tranche {n} : {n_rows:,} lignes en {time.time() - t0:,.0f} s, "
                  f"C: {shutil.disk_usage('C:/').free / 1e9:.1f} Go libres", flush=True)
            if args.test:
                break
            if shutil.disk_usage("C:/").free / 1e9 < 3:
                sys.exit("Arrêt : moins de 3 Go libres sur C:.")

    total = Counter()
    for c in done.values():
        total.update(c)

    if args.test:
        print(shell(f"count '{tx_table}'\ncount '{idx_table}'"))
        shell(f"disable '{tx_table}'\ndrop '{tx_table}'\ndisable '{idx_table}'\ndrop '{idx_table}'")
        print(f"tables temporaires supprimées. Fraudes dans l'échantillon : {total['global|fraud']}")
        return

    stats = happybase.Connection("localhost", 9090, timeout=60000).table("stats")
    for name in {k.split("|")[0] for k in total}:
        data = {b"c:total": str(total[f"{name}|total"]).encode()}
        if name == "global":
            data[b"c:fraud_1"] = str(total["global|fraud"]).encode()
            data[b"c:fraud_0"] = str(total["global|total"] - total["global|fraud"]).encode()
        else:
            data[b"c:fraud"] = str(total[f"{name}|fraud"]).encode()
        stats.put(name.encode(), data)
    print(f"Terminé : {total['global|total']:,} lignes, {total['global|fraud']:,} fraudes.")


if __name__ == "__main__":
    main()
