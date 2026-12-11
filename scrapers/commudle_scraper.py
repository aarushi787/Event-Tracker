"""Scraper for Commudle events relevant to AI, filtered for Pune.

robots.txt (commudle.com/robots.txt) only disallows /my-profile. Commudle's
Terms and Conditions (commudle.com/policies/terms-and-conditions) contain no
scraping/crawling restriction.

Commudle's /events page is an Angular SPA that renders nothing server-side;
scraping its HTML would mean driving a full browser just to read data the
app itself fetches from a plain JSON API. That API --
https://json.commudle.com/api/v2/events/public -- is public, unauthenticated,
and is the same endpoint the site's own frontend calls, so it's read directly
with plain Fetcher (one request, no browser, no parallel hammering).

The API has no location/city filter, so Pune relevance is applied after the
fact: an event is kept only if its venue address or community name mentions
Pune (case-insensitive), in addition to the usual AI-keyword filter.
"""

from __future__ import annotations

import sys
from datetime import datetime
from pathlib import Path

from scrapling.fetchers import Fetcher

sys.path.insert(0, str(Path(__file__).parent))
from common import EventRecord, is_ai_relevant, is_upcoming  # noqa: E402

API_URL = "https://json.commudle.com/api/v2/events/public"


def _mentions_pune(*texts: str | None) -> bool:
    return any(t and "pune" in t.lower() for t in texts)


def _format_event(item: dict) -> EventRecord | None:
    name = item.get("name") or ""
    start_time = item.get("start_time")
    if not name or not start_time:
        return None

    try:
        start_dt = datetime.fromisoformat(start_time)
    except ValueError:
        return None

    if not is_upcoming(start_dt):
        return None

    description = item.get("description") or ""
    kommunity = item.get("kommunity") or {}
    organiser = kommunity.get("name") or item.get("kommunity_slug") or "Unknown"

    locations = item.get("event_locations") or []
    venue = locations[0].get("address") or locations[0].get("name") if locations else ""
    venue = venue or "Online"

    if not _mentions_pune(venue, organiser, item.get("kommunity_slug")):
        return None

    if not is_ai_relevant(name, description, organiser):
        return None

    slug = item.get("slug") or ""
    event_url = f"https://www.commudle.com/communities/{item.get('kommunity_slug')}/events/{slug}" if slug else ""

    return EventRecord(
        title=name.strip(),
        date=start_dt.strftime("%Y-%m-%d"),
        time=start_dt.strftime("%H:%M"),
        venue=venue,
        organiser=organiser,
        event_url=event_url,
        price="Unknown",  # not present on this endpoint's payload
        source="Commudle",
    )


def run() -> list[EventRecord]:
    records: list[EventRecord] = []

    page = Fetcher.get(
        API_URL, params={"when": "future", "limit": "100"}, stealthy_headers=True, timeout=30
    )
    if page.status != 200:
        print(f"[commudle] API HTTP {page.status}, aborting")
        return records

    try:
        payload = page.json()
    except Exception:
        print("[commudle] could not parse JSON response, aborting")
        return records

    items = [entry.get("data", {}) for entry in (payload.get("data") or {}).get("page", [])]
    print(f"[commudle] {len(items)} future events fetched from API")

    for item in items:
        rec = _format_event(item)
        if rec:
            records.append(rec)
            print(f"[commudle] kept: {rec.title}")

    return records


if __name__ == "__main__":
    for r in run():
        print(r)
