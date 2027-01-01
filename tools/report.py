"""Run from any directory with Node 24+ (native .ts type-stripping) and chdb 3.7.2."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

import chdb

tools = Path(__file__).resolve().parent
rows = subprocess.check_output(["node", tools.parent / "web/tests/check-catalog.ts"])
with tempfile.TemporaryDirectory() as temp:
    previous = os.getcwd()
    try:
        os.chdir(temp)
        Path("judgments.jsonl").write_bytes(rows)
        result = chdb.query((tools / "catalog.sql").read_text(), "JSONEachRow")
    finally:
        os.chdir(previous)
report = json.loads(str(result))
for metric in ("baseline", "enriched", "tasks"):
    report[metric] = int(report[metric])
print(json.dumps(report, ensure_ascii=False, indent=2))
