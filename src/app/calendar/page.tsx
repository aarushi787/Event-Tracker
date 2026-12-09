import type { Metadata } from "next";
import { io } from "next/cache";
import { auth } from "@/auth";
import { getCalendarData } from "@/lib/calendar";
import { buildCalendarItems } from "@/lib/calendar-events";
import { getAllUserActionItems } from "@/lib/notes";
import { generateCalendarToken } from "@/lib/calendar-token";
import { CalendarView } from "@/components/calendar/calendar-view";

export const metadata: Metadata = {
  title: "Calendar | Pune AI Events",
  description: "Your built-in calendar of AI events in Pune.",
};

// Reads the session and the signed-in user's own data on every request,
// so there is no useful static shell to prerender for this page.
export const instant = false;

export default async function CalendarPage() {
  await io();
  const session = await auth();
  const userId = session?.user?.id ?? null;
  const [{ events, personalEvents, userEvents }, actionItems] = await Promise.all([
    getCalendarData(userId),
    userId ? getAllUserActionItems(userId) : Promise.resolve([]),
  ]);
  const items = buildCalendarItems(events, personalEvents, userEvents);
  const feedUrl = userId
    ? `${process.env.APP_BASE_URL ?? ""}/api/calendar/${generateCalendarToken(userId)}`
    : null;

  return (
    <CalendarView
      items={items}
      actionItems={actionItems}
      isLoggedIn={Boolean(session?.user)}
      feedUrl={feedUrl}
    />
  );
}
