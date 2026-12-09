"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function disconnectTelegramAction(): Promise<void> {
  const session = await auth()
  if (!session?.user) return

  await prisma.user.update({
    where: { id: session.user.id },
    data: { telegramChatId: null },
  })

  revalidatePath("/settings")
}
