import type { Metadata } from "next";
import { io } from "next/cache";
import { auth } from "@/auth";
import { getCalendarData } from "@/lib/calendar";
import { buildCalendarItems } from "@/lib/calendar-events";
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
  const { events, personalEvents, userEvents } = await getCalendarData(userId);
  const items = buildCalendarItems(events, personalEvents, userEvents);

  return <CalendarView items={items} isLoggedIn={Boolean(session?.user)} />;
}
