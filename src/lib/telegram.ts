const TELEGRAM_API_BASE = "https://api.telegram.org"

function getBotToken(): string | null {
  return process.env.TELEGRAM_BOT_TOKEN ?? null
}

export function getTelegramBotUsername(): string | null {
  return process.env.TELEGRAM_BOT_USERNAME ?? null
}

export async function sendTelegramMessage(chatId: string, text: string): Promise<boolean> {
  const token = getBotToken()
  if (!token) return false

  try {
    const response = await fetch(`${TELEGRAM_API_BASE}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    })
    return response.ok
  } catch {
    return false
  }
}

export async function setTelegramWebhook(webhookUrl: string, secretToken: string): Promise<boolean> {
  const token = getBotToken()
  if (!token) return false

  try {
    const response = await fetch(`${TELEGRAM_API_BASE}/bot${token}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, secret_token: secretToken }),
    })
    return response.ok
  } catch {
    return false
  }
}
