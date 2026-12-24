"""Export MSEDCL monthly circle summaries. Install pypdf==7.4.2 first."""
import csv
import json
from pathlib import Path
import re
import sys
from io import BytesIO
from urllib.request import urlopen

from pypdf import PdfReader


# Reviewed reports from https://www.mahadiscom.in/en/consumer/reliability-indices/
REPORTS = {
    "2025-12": ("DEC-25", "2026/02/RI-DEC25-wp.pdf"),
    "2026-01": ("JAN-26", "2026/03/RI-JAN26-wp.pdf"),
    "2026-02": ("FEB-26", "2026/03/RI-FEB-26-wp.pdf"),
    "2026-03": ("MAR-26", "2026/05/RI-Mar26-wp.pdf"),
    # April and May have unreadable table text. Don't infer their values.
    "2026-06": ("JUN-26", "2026/08/RI-JUN26.pdf"),
    "2026-07": ("JUL-26", "2026/10/RI-JUL26-ww.pdf"),
    "2026-08": ("AUG-26", "2026/10/RI-AUG26-ww.pdf"),
}


def circles(text, label):
    if f"excluding ag feeders for the month {label.lower()}" not in text.lower():
        raise ValueError(f"Unexpected report scope or month for {label}")
    rows = {}
    for line in text.splitlines():
        # Zone and state totals have no serial number.
        if not re.match(r"^\d+ [A-Z]", line):
            continue
        name, *values = line.rsplit(maxsplit=10)
        serial, circle = name.split(maxsplit=1)
        circle = " ".join(circle.split())
        if int(serial) != len(rows) + 1 or circle in rows:
            raise ValueError(f"Missing or duplicate row in {label}: {name}")
        feeders, affected, customers, hits, _, _, weighted = map(int, values[:7])
        if not 0 <= affected <= feeders or customers <= 0 or hits <= 0:
            raise ValueError(f"Invalid counts for {circle}")
        ratios = hits / customers, weighted / customers, weighted / hits
        for reported, calculated in zip(values[7:], ratios, strict=True):
            # Allow rounding to three decimals before display at two decimals.
            if not abs(float(reported) - calculated) <= 0.0055:
                raise ValueError(f"Index mismatch in {label}: {circle} {reported}")
        rows[circle] = values[7:]
    if len(rows) != 44:
        raise ValueError(f"Expected 44 circles for {label}, got {len(rows)}")
    return rows


def collect():
    records = []
    previous = None
    for month, (label, path) in REPORTS.items():
        url = "https://www.mahadiscom.in/wp-content/uploads/" + path
        with urlopen(url, timeout=30) as response:
            pdf = PdfReader(BytesIO(response.read()))
        rows = circles("\n".join(page.extract_text() for page in pdf.pages), label)
        if previous is not None and rows.keys() != previous:
            raise ValueError(f"Circle names changed in {month}")
        previous = rows.keys()
        records.extend((month, name, *indices, url) for name, indices in rows.items())
    return records


def publish(records):
    import psycopg

    with psycopg.connect("") as db:
        db.execute("""CREATE TABLE IF NOT EXISTS msedcl_reliability (
            month date NOT NULL, circle text NOT NULL, saifi numeric NOT NULL,
            saidi_minutes numeric NOT NULL, caidi_minutes numeric NOT NULL,
            source_url text NOT NULL, PRIMARY KEY (month, circle))""")
        with db.cursor() as cursor:
            cursor.executemany("""
                INSERT INTO msedcl_reliability VALUES (%s,%s,%s,%s,%s,%s)
                ON CONFLICT (month, circle) DO UPDATE SET
                  saifi=excluded.saifi, saidi_minutes=excluded.saidi_minutes,
                  caidi_minutes=excluded.caidi_minutes, source_url=excluded.source_url
            """, [(month + "-01", *row) for month, *row in records])
        data = {}
        for name, month, frequency, duration in db.execute("""
            SELECT circle, to_char(month, 'YYYY-MM'), saifi, saidi_minutes
            FROM msedcl_reliability ORDER BY circle, month
        """):
            data.setdefault(name, {})[month] = [float(frequency), float(duration)]
    target = Path(__file__).resolve().parents[1] / "public/assets/msedcl.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    temp = target.with_suffix(".json.tmp")
    temp.write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")
    temp.replace(target)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--publish", action="store_true", help="Upsert into PostgreSQL using PG* settings and export dashboard data")
    args = parser.parse_args()
    records = collect()
    if args.publish:
        publish(records)
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(("month", "circle", "saifi", "saidi_minutes", "caidi_minutes", "source_url"))
    writer.writerows(records)
