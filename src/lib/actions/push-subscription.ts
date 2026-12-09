"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { pushSubscriptionSchema } from "@/lib/validation/push"

export interface SubscribePushResult {
  ok: boolean
  error?: string
}

export async function subscribePushAction(input: unknown): Promise<SubscribePushResult> {
  const session = await auth()
  if (!session?.user) {
    return { ok: false, error: "You must be logged in." }
  }

  const parsed = pushSubscriptionSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: "Invalid subscription." }
  }

  await prisma.pushSubscription.upsert({
    where: { endpoint: parsed.data.endpoint },
    create: {
      userId: session.user.id,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.p256dh,
      auth: parsed.data.auth,
    },
    update: {
      userId: session.user.id,
      p256dh: parsed.data.p256dh,
      auth: parsed.data.auth,
    },
  })

  return { ok: true }
}

export async function unsubscribePushAction(endpoint: string): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    return
  }

  await prisma.pushSubscription.deleteMany({
    where: { endpoint, userId: session.user.id },
  })
}
