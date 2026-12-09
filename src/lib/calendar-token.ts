import crypto from "crypto"

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET must be set to sign calendar feed tokens.")
  }
  return secret
}

function sign(userId: string): string {
  return crypto.createHmac("sha256", getSecret()).update(userId).digest("hex").slice(0, 32)
}

// Self-contained signed token (no DB column needed): userId + a truncated
// HMAC, so a calendar feed URL can be verified without a userId lookup table.
export function generateCalendarToken(userId: string): string {
  const encodedId = Buffer.from(userId, "utf8").toString("base64url")
  return `${encodedId}.${sign(userId)}`
}

export function verifyCalendarToken(token: string): string | null {
  const cleaned = token.replace(/\.ics$/i, "")
  const [encodedId, signature] = cleaned.split(".")
  if (!encodedId || !signature) {
    return null
  }

  let userId: string
  try {
    userId = Buffer.from(encodedId, "base64url").toString("utf8")
  } catch {
    return null
  }

  const expected = sign(userId)
  const expectedBuf = Buffer.from(expected, "utf8")
  const actualBuf = Buffer.from(signature, "utf8")

  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return null
  }

  return userId
}
