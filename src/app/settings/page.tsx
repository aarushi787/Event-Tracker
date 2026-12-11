import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { io } from "next/cache"
import { CheckCircle2 } from "lucide-react"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { generateTelegramLinkToken } from "@/lib/telegram-link-token"
import { getTelegramBotUsername } from "@/lib/telegram"
import { disconnectTelegramAction } from "@/lib/actions/settings"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Settings | Pune AI Events",
  description: "Manage how Pune AI Events reaches you.",
}

export const instant = false

export default async function SettingsPage() {
  await io()
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { telegramChatId: true },
  })

  const botUsername = getTelegramBotUsername()
  const linkUrl = botUsername
    ? `https://t.me/${botUsername}?start=${generateTelegramLinkToken(session.user.id)}`
    : null

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <h1 className="font-serif text-3xl font-extrabold text-ink">Settings</h1>

      <section className="glass-card mt-8 p-6">
        <h2 className="text-lg font-semibold text-ink">Telegram reminders</h2>
        <p className="mt-1 text-sm text-stone">
          Get event reminders sent to Telegram in addition to push notifications.
        </p>

        {user?.telegramChatId ? (
          <form action={disconnectTelegramAction} className="mt-4">
            <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-forest">
              <CheckCircle2 className="size-4" />
              Telegram is connected.
            </p>
            <Button type="submit" variant="outline" size="sm">
              Disconnect Telegram
            </Button>
          </form>
        ) : linkUrl ? (
          <Button
            nativeButton={false}
            render={<a href={linkUrl} target="_blank" rel="noopener noreferrer" />}
            size="sm"
            className="mt-4"
          >
            Connect Telegram
          </Button>
        ) : (
          <p className="mt-4 text-sm text-stone">
            Telegram isn&apos;t configured for this deployment yet.
          </p>
        )}
      </section>
    </main>
  )
}
