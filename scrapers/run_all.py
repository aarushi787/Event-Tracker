"""Run every allowed-source scraper, merge, dedupe and write data/pune_ai_events.csv.

Usage: python scrapers/run_all.py
"""

from __future__ import annotations

import sys
import traceback
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import EventRecord, dedupe, write_csv  # noqa: E402

import commudle_scraper  # noqa: E402
import hasgeek_scraper  # noqa: E402
import luma_scraper  # noqa: E402

OUTPUT_PATH = Path(__file__).parent.parent / "data" / "pune_ai_events.csv"

SCRAPERS = [
    ("Lu.ma", luma_scraper),
    ("Hasgeek", hasgeek_scraper),
    ("Commudle", commudle_scraper),
]


def main() -> None:
    all_records: list[EventRecord] = []
    failures: list[tuple[str, str]] = []

    for name, module in SCRAPERS:
        print(f"\n=== {name} ===")
        try:
            records = module.run()
            all_records.extend(records)
        except Exception as exc:  # noqa: BLE001
            print(f"[{name}] FAILED: {exc}")
            traceback.print_exc()
            failures.append((name, str(exc)))

    before = len(all_records)
    deduped = dedupe(all_records)
    write_csv(OUTPUT_PATH, deduped)

    print(f"\n=== Summary ===")
    print(f"Total records collected: {before}")
    print(f"After de-duplication (title + date): {len(deduped)}")
    print(f"Written to: {OUTPUT_PATH}")

    if failures:
        print("\nSources that failed:")
        for name, err in failures:
            print(f"  - {name}: {err}")
    else:
        print("\nAll sources ran without raising an error.")

    print("\nFirst 20 rows:")
    for r in deduped[:20]:
        print(f"  {r.date} {r.time} | {r.title} | {r.venue} | {r.organiser} | {r.price} | {r.source}")


if __name__ == "__main__":
    main()
