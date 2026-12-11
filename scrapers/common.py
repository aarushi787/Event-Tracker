"""Shared helpers for the Pune AI events scrapers.

Only three sources are scraped here: Lu.ma, Hasgeek and Commudle. Konfhub,
Allevents.in and the MCCIA events page were checked (robots.txt + Terms of
Use/Service) and each explicitly forbids automated scraping, so they are not
scraped. Meetup and Eventbrite are out of scope for this collector: Meetup's
public ICS feeds are already consumed by this project's own ingestion
pipeline (src/lib/ingestion/sources.ts), and Eventbrite has no official public
API available to an unapproved developer, so there is no officially-sanctioned
way to pull their events here.
"""

from __future__ import annotations

import csv
import re
import time
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path

# Be polite: a fixed delay between requests to any one source, no parallel hammering.
REQUEST_DELAY_SECONDS = 2.0

AI_KEYWORDS = [
    "artificial intelligence",
    r"\bai\b",
    r"\bml\b",
    "machine learning",
    "generative ai",
    "genai",
    "gen ai",
    "llm",
    "large language model",
    "data science",
    r"\bagents?\b",
    "agentic",
    "deep learning",
    "neural network",
    "nlp",
    "computer vision",
]
_AI_PATTERN = re.compile("|".join(AI_KEYWORDS), re.IGNORECASE)


def is_ai_relevant(*texts: str | None) -> bool:
    """True if any of the given text fields mention AI/ML/GenAI/LLM/data science/agents."""
    joined = " ".join(t for t in texts if t)
    return bool(_AI_PATTERN.search(joined))


def is_upcoming(dt: datetime) -> bool:
    """True if dt (timezone-aware or naive-UTC) is today or later, compared in UTC."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    return dt.astimezone(timezone.utc) >= today_start


def polite_sleep() -> None:
    time.sleep(REQUEST_DELAY_SECONDS)


@dataclass
class EventRecord:
    title: str
    date: str  # YYYY-MM-DD
    time: str  # HH:MM local (IST where known)
    venue: str
    organiser: str
    event_url: str
    price: str  # "Free", "Paid", or "Unknown"
    source: str

    def dedup_key(self) -> tuple[str, str]:
        return (self.title.strip().lower(), self.date)


def write_csv(path: Path, records: list[EventRecord]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = ["title", "date", "time", "venue", "organiser", "event_url", "price", "source"]
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for r in records:
            writer.writerow(asdict(r))


def dedupe(records: list[EventRecord]) -> list[EventRecord]:
    seen: set[tuple[str, str]] = set()
    out: list[EventRecord] = []
    for r in records:
        key = r.dedup_key()
        if key in seen:
            continue
        seen.add(key)
        out.append(r)
    return out
