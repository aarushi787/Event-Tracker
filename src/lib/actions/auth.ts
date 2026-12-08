"use server"

import crypto from "crypto"
import { AuthError } from "next-auth"
import { prisma } from "@/lib/prisma"
import { hashPassword } from "@/lib/password"
import { signIn, signOut } from "@/auth"
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth"

export interface ActionResult {
  error?: string
}

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000

export async function signupAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name") || undefined,
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const { name, email, password } = parsed.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { error: "An account with this email already exists." }
  }

  const passwordHash = await hashPassword(password)
  await prisma.user.create({ data: { name, email, passwordHash } })

  try {
    await signIn("credentials", { email, password, redirectTo: "/events" })
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created, but sign-in failed. Please log in." }
    }
    throw error
  }

  return {}
}

export async function loginAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { error: "Invalid email or password." }
  }

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/events" })
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." }
    }
    throw error
  }

  return {}
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" })
}

export interface ForgotPasswordResult extends ActionResult {
  resetUrl?: string
}

export async function forgotPasswordAction(
  _prevState: ForgotPasswordResult,
  formData: FormData
): Promise<ForgotPasswordResult> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") })

  if (!parsed.success) {
    return { error: "Enter a valid email address." }
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } })

  // Same response whether or not the account exists, so we don't leak which
  // emails are registered.
  if (!user) {
    return {}
  }

  const rawToken = crypto.randomBytes(32).toString("hex")
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex")

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  })

  const base = process.env.APP_BASE_URL ?? ""
  return { resetUrl: `${base}/reset-password?token=${rawToken}` }
}

export async function resetPasswordAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." }
  }

  const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex")
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } })

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { error: "This reset link is invalid or has expired." }
  }

  const passwordHash = await hashPassword(parsed.data.password)

  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ])

  return {}
}
