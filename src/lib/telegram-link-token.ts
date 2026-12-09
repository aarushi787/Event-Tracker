import crypto from "crypto"

const LINK_TOKEN_TTL_MS = 10 * 60 * 1000 // 10 minutes: long enough to open Telegram and hit Start

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET must be set to sign Telegram link tokens.")
  }
  return secret
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex").slice(0, 32)
}

export function generateTelegramLinkToken(userId: string): string {
  const payload = { u: userId, exp: Date.now() + LINK_TOKEN_TTL_MS }
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url")
  return `${encodedPayload}.${sign(encodedPayload)}`
}

export function verifyTelegramLinkToken(token: string): string | null {
  const [encodedPayload, signature] = token.split(".")
  if (!encodedPayload || !signature) {
    return null
  }

  const expected = sign(encodedPayload)
  const expectedBuf = Buffer.from(expected, "utf8")
  const actualBuf = Buffer.from(signature, "utf8")
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return null
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as {
      u: string
      exp: number
    }
    if (typeof payload.u !== "string" || typeof payload.exp !== "number") {
      return null
    }
    if (payload.exp < Date.now()) {
      return null
    }
    return payload.u
  } catch {
    return null
  }
}
