"""Scraper for Hasgeek event/session pages relevant to AI.

robots.txt (hasgeek.com/robots.txt) only disallows /account and /login.
Hasgeek's privacy policy (hasgeek.com/communitytech/our-privacy/) -- the
closest published policy to a Terms page -- contains no scraping/crawling
restriction either.

Hasgeek doesn't have one flat "/events" listing; each project (fifthelephant,
anthillinside, rootconf, etc.) runs its own proposals/meetup pages, and the
homepage links to whichever ones are currently live. Every such page embeds
clean schema.org Event JSON-LD, so we read the homepage for candidate links,
then read each page's JSON-LD -- all via plain Fetcher (server-rendered,
no JavaScript needed).
"""

from __future__ import annotations

import json
import re
import sys
from datetime import datetime
from pathlib import Path

from scrapling.fetchers import Fetcher

sys.path.insert(0, str(Path(__file__).parent))
from common import EventRecord, is_ai_relevant, is_upcoming, polite_sleep  # noqa: E402

BASE_URL = "https://hasgeek.com"
_CANDIDATE_LINK_RE = re.compile(r"^/[a-z0-9_]+/[a-z0-9-]+/?$")
_SKIP_PATHS = {"/about", "/login"}


def _find_candidate_links(home_html_page) -> list[str]:
    hrefs = home_html_page.css("a::attr(href)").getall()
    candidates = sorted(
        {h for h in hrefs if _CANDIDATE_LINK_RE.match(h) and h not in _SKIP_PATHS}
    )
    return candidates


def _parse_event_ld(page) -> dict | None:
    for block in page.css('script[type="application/ld+json"]::text').getall():
        try:
            data = json.loads(block)
        except json.JSONDecodeError:
            continue
        if isinstance(data, dict) and data.get("@type") == "Event":
            return data
    return None


def _format_event(ld: dict, page_url: str) -> EventRecord | None:
    name = ld.get("name") or ""
    start_date = ld.get("startDate")
    if not name or not start_date:
        return None

    try:
        start_dt = datetime.fromisoformat(start_date)
    except ValueError:
        return None

    if not is_upcoming(start_dt):
        return None

    description = ld.get("description") or ""
    if not is_ai_relevant(name, description):
        return None

    location = ld.get("location") or {}
    if location.get("@type") == "VirtualLocation":
        venue = "Online"
    else:
        venue = location.get("name") or location.get("address") or "Unknown"

    organiser = (ld.get("organizer") or {}).get("name", "Hasgeek")

    return EventRecord(
        title=name.strip(),
        date=start_dt.strftime("%Y-%m-%d"),
        time=start_dt.strftime("%H:%M"),
        venue=venue,
        organiser=organiser,
        event_url=ld.get("url") or page_url,
        price="Unknown",  # Hasgeek's Event JSON-LD doesn't carry price/offers
        source="Hasgeek",
    )


def run() -> list[EventRecord]:
    records: list[EventRecord] = []

    home = Fetcher.get(BASE_URL + "/", stealthy_headers=True, timeout=30)
    if home.status != 200:
        print(f"[hasgeek] homepage HTTP {home.status}, aborting")
        return records

    links = _find_candidate_links(home)
    print(f"[hasgeek] {len(links)} candidate project/session links found")

    for i, link in enumerate(links):
        if i > 0:
            polite_sleep()
        url = BASE_URL + link
        page = Fetcher.get(url, stealthy_headers=True, timeout=30)
        if page.status != 200:
            print(f"[hasgeek] {link}: HTTP {page.status}, skipping")
            continue

        ld = _parse_event_ld(page)
        if not ld:
            continue

        rec = _format_event(ld, url)
        if rec:
            records.append(rec)
            print(f"[hasgeek] kept: {rec.title}")

    return records


if __name__ == "__main__":
    for r in run():
        print(r)
