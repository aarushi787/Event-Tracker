import { prisma } from "@/lib/prisma"
import type { UserEvent } from "@/generated/prisma/client"

export async function getUserEvent(
  userId: string,
  eventId: string
): Promise<UserEvent | null> {
  return prisma.userEvent.findUnique({
    where: { userId_eventId: { userId, eventId } },
  })
}
