"""Scraper for Lu.ma AI community calendars relevant to Pune.

robots.txt (lu.ma/robots.txt) only disallows a handful of paths for Googlebot
(/social-share, /in/, /company/, /session-*) and none of them apply here.
Lu.ma's Terms of Use (checked at lu.ma/terms) contain no clause restricting
scraping, crawling or automated access.

Lu.ma does not have a dedicated "Pune" city discovery page (its curated
/discover city list only includes Mumbai, Bengaluru and New Delhi for India),
so instead of discover/search we read known Pune-focused community calendars
directly. Each calendar page is a server-rendered Next.js page that embeds a
full JSON payload in a <script id="__NEXT_DATA__"> tag -- plain Fetcher.get
(no browser) is sufficient to retrieve it.
"""

from __future__ import annotations

import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

from scrapling.fetchers import Fetcher

sys.path.insert(0, str(Path(__file__).parent))
from common import EventRecord, is_ai_relevant, is_upcoming, polite_sleep  # noqa: E402

# Pune-specific Lu.ma community calendars found via web search and verified live.
CALENDAR_SLUGS = [
    "puneaicommunity",   # Pune AI Community (PAIC) -- city: Pune, Maharashtra (confirmed in its own JSON)
    "aicollectivepune",  # AI Collective Pune
    "TBGenAI",           # TechBrewers GenAI Meetup - Pune
]

_NEXT_DATA_RE = re.compile(
    r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', re.S
)


def _extract_calendar_json(html: str) -> dict | None:
    m = _NEXT_DATA_RE.search(html)
    if not m:
        return None
    try:
        return json.loads(m.group(1))
    except json.JSONDecodeError:
        return None


def _format_event(entry: dict, calendar_name: str) -> EventRecord | None:
    ev = entry.get("event") or {}
    name = ev.get("name") or ""
    start_at = ev.get("start_at")
    if not name or not start_at:
        return None

    try:
        start_dt = datetime.fromisoformat(start_at.replace("Z", "+00:00"))
    except ValueError:
        return None

    if not is_upcoming(start_dt):
        return None

    geo = ev.get("geo_address_info") or {}
    venue_parts = [geo.get("sublocality"), geo.get("city")]
    venue = ", ".join(p for p in venue_parts if p) or (
        "Online" if ev.get("location_type") == "online" else "Unknown"
    )

    description = ev.get("description") or ""
    if not is_ai_relevant(name, description, calendar_name):
        return None

    slug = ev.get("url") or ""
    event_url = f"https://lu.ma/{slug}" if slug else ""

    local_dt = start_dt.astimezone(timezone.utc)
    return EventRecord(
        title=name.strip(),
        date=local_dt.strftime("%Y-%m-%d"),
        time=local_dt.strftime("%H:%M"),
        venue=venue,
        organiser=calendar_name or "Unknown",
        event_url=event_url,
        price="Unknown",  # price isn't present on the calendar listing payload
        source="Lu.ma",
    )


def run() -> list[EventRecord]:
    records: list[EventRecord] = []
    for i, slug in enumerate(CALENDAR_SLUGS):
        if i > 0:
            polite_sleep()
        page = Fetcher.get(f"https://lu.ma/{slug}", stealthy_headers=True, timeout=30)
        if page.status != 200:
            print(f"[luma] {slug}: HTTP {page.status}, skipping")
            continue

        data = _extract_calendar_json(page.html_content)
        if not data:
            print(f"[luma] {slug}: could not find __NEXT_DATA__, skipping")
            continue

        try:
            calendar_data = data["props"]["pageProps"]["initialData"]["data"]
        except (KeyError, TypeError):
            print(f"[luma] {slug}: unexpected JSON shape, skipping")
            continue

        calendar_name = (calendar_data.get("calendar") or {}).get("name", slug)
        entries = (calendar_data.get("upcoming") or {}).get("entries") or []
        kept = 0
        for entry in entries:
            rec = _format_event(entry, calendar_name)
            if rec:
                records.append(rec)
                kept += 1
        print(f"[luma] {slug}: {len(entries)} upcoming entries, {kept} AI-relevant")

    return records


if __name__ == "__main__":
    for r in run():
        print(r)
