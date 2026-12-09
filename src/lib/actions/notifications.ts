"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function markNotificationReadAction(notificationId: string): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  await prisma.notification.updateMany({
    where: { id: notificationId, userId: session.user.id, readAt: null },
    data: { readAt: new Date() },
  })

  revalidatePath("/notifications")
}

export async function markAllNotificationsReadAction(): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("You must be logged in.")
  }

  await prisma.notification.updateMany({
    where: { userId: session.user.id, readAt: null },
    data: { readAt: new Date() },
  })

  revalidatePath("/notifications")
}
