import type { EventCategory, EventMode } from "@/generated/prisma/enums"

export const categoryLabels: Record<EventCategory, string> = {
  meetup: "Meetup",
  conference: "Conference",
  workshop: "Workshop",
  hackathon: "Hackathon",
  seminar: "Seminar",
  webinar: "Webinar",
  academic_conference: "Academic Conference",
  college_fest: "College Fest",
  networking: "Networking",
}

export const modeLabels: Record<EventMode, string> = {
  in_person: "In-person",
  online: "Online",
  hybrid: "Hybrid",
}
