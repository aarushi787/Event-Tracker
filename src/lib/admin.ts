import { redirect } from "next/navigation"
import { auth } from "@/auth"
import type { Session } from "next-auth"

export async function requireAdmin(): Promise<Session> {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  if (session.user.role !== "admin") {
    redirect("/")
  }

  return session
}
