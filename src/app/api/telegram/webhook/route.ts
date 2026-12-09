import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendTelegramMessage } from "@/lib/telegram"
import { verifyTelegramLinkToken } from "@/lib/telegram-link-token"

interface TelegramUpdate {
  message?: {
    chat: { id: number }
    text?: string
  }
}

export async function POST(request: Request): Promise<Response> {
  const secretHeader = request.headers.get("x-telegram-bot-api-secret-token")
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET

  if (!expectedSecret || secretHeader !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const update = (await request.json()) as TelegramUpdate
  const message = update.message
  const text = message?.text?.trim()
  const chatId = message?.chat.id

  if (!text || chatId == null) {
    return NextResponse.json({ ok: true })
  }

  const startMatch = text.match(/^\/start\s+(\S+)$/)
  if (startMatch) {
    const userId = verifyTelegramLinkToken(startMatch[1])
    if (!userId) {
      await sendTelegramMessage(
        String(chatId),
        "This link has expired. Go back to Pune AI Events and tap Connect Telegram again."
      )
      return NextResponse.json({ ok: true })
    }

    try {
      await prisma.user.update({
        where: { id: userId },
        data: { telegramChatId: String(chatId) },
      })
    } catch {
      await sendTelegramMessage(
        String(chatId),
        "That account no longer exists. Please sign up again at Pune AI Events."
      )
      return NextResponse.json({ ok: true })
    }

    await sendTelegramMessage(
      String(chatId),
      "You're connected! Pune AI Events will send your event reminders here."
    )
    return NextResponse.json({ ok: true })
  }

  if (text === "/start") {
    await sendTelegramMessage(
      String(chatId),
      "Open Pune AI Events and tap Connect Telegram in your settings to link this chat."
    )
  }

  return NextResponse.json({ ok: true })
}
