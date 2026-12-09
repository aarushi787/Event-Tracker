Phase 1: Foundation

What gets built: the Next.js project, database tables, 10 sample Pune events (the real ones from earlier), the events list page and the event detail page.
What you can test: open the app, see the events, click one, and see full details with a working Register link.

Phase 2: Login and your status

What gets built: sign-up and login with email and password, Interested / Registered / Going / Attended buttons, and bookmarks.
What you can test: log in, mark DevFest as "Going", refresh, and the status is still there.

Phase 3: Built-in calendar

What gets built: the /calendar page with month, week, day and list views, filters, a side panel when you click an event, your own entries (e.g. "Office"), and clash warnings.
What you can test: see all events on the calendar, colour-coded by your status, and add your own blocks.

Phase 4: Automatic event finding

What gets built: the scrapers for Luma, Meetup, GDG and the other sites (no API keys), the AI-event filter, duplicate merging, and the job that runs every 6 hours.
What you can test: run it once and real new events appear without you adding them. This is the core of the app.

Phase 5: Notes

What gets built: notes for each event (Before, After and People I met), contacts, action items, tags, attachments, the /notes page with search, and export to Markdown or PDF.
What you can test: write notes on an event, find them later by search, and export them.

Phase 6: Reminders and alerts

What gets built: reminders 1 day and 2 hours before each event, "leave by" travel alerts, registration-closing alerts, change or cancellation alerts, the notification bell, and phone or browser push.
What you can test: mark an event as Going and get a push notification before it.

Phase 7: Admin and extras

What gets built: an admin page to approve or reject events the app wasn't sure about, an option to add an event by pasting its URL, a public "Submit event" form for organizers, the map view, and the dashboard.
What you can test: paste any event link and it appears in the app; see events on a map of Pune.

Phase 8: Phone app and bonus features

What gets built: install on your phone (PWA), notes that work offline, a Telegram bot for alerts, optional AI buttons (summarize notes, write a LinkedIn post), and the .ics download.
What you can test: install it on your phone like a normal app and get alerts on Telegram.

Phase 9: Testing and launch

What gets built: automated tests, a README with setup steps, and deployment to Vercel with a live link.
What you can test: the app is online at a real URL you can share.