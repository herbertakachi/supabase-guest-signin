"""Generate SQL for the guest data, with CSV text encoded as data."""
import argparse
import base64
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOKINGS = "Guest Bookings Export, Aug-Nov 2026.csv"
REFUNDS = "Guest Refund Requests from the Help Chat, Sep-Nov 2026.csv"
GUESTS = {f"guest{i:02d}@example.com" for i in range(1, 41)}


def read_csv(filename):
    with (ROOT / filename).open(encoding="utf-8-sig", newline="") as source:
        rows = list(csv.DictReader(source, strict=True))
    if any(None in row or None in row.values() for row in rows):
        raise ValueError(f"Malformed row in {filename}")
    return rows


def load_data():
    bookings = read_csv(BOOKINGS)
    refunds = read_csv(REFUNDS)
    for rows, id_field, count in (
        (bookings, "booking_id", 120),
        (refunds, "request_id", 50),
    ):
        if len(rows) != count or len({row[id_field] for row in rows}) != count:
            raise ValueError(f"Expected {count} unique {id_field} values")
    if {row["guest_user_email"] for row in bookings} != GUESTS:
        raise ValueError("Booking owner emails differ from the expected guest accounts")
    if any(row["requester_email"] not in GUESTS for row in refunds):
        raise ValueError("Unexpected refund requester email")

    listings = {}
    for row in bookings:
        listing = {key: row[key] for key in ("listing_id", "listing_title", "host_name")}
        if listings.setdefault(row["listing_id"], listing) != listing:
            raise ValueError("Listing title or host name varies across bookings")
    if set(listings) != {f"LST-{i}" for i in range(2001, 2061)}:
        raise ValueError("Listing IDs differ from the expected range")

    return {"listings": list(listings.values()), "bookings": bookings, "refunds": refunds,
            "emails": sorted(GUESTS)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Path for generated SQL")
    args = parser.parse_args()
    payload = base64.b64encode(json.dumps(load_data()).encode("utf-8")).decode("ascii")
    template = (ROOT / "supabase" / "import_guest_data.sql.in").read_text(encoding="utf-8")
    with args.output.open("x", encoding="utf-8", newline="\n") as output:
        output.write(template.replace("@PAYLOAD@", payload))


if __name__ == "__main__":
    main()
