import NextAuth, { type DefaultSession } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import { verifyPassword } from "@/lib/password"
import { loginSchema } from "@/lib/validation/auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
    } & DefaultSession["user"]
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email" },
        password: { label: "Password" },
      },
      authorize: async (credentials) => {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        })

        if (!user?.passwordHash) {
          return null
        }

        const isValid = await verifyPassword(parsed.data.password, user.passwordHash)
        if (!isValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        const typedToken = token as Record<string, unknown>
        typedToken.id = user.id
        typedToken.role = (user as { role: string }).role
      }
      return token
    },
    session({ session, token }) {
      const typedToken = token as Record<string, unknown>
      if (typeof typedToken.id === "string") {
        session.user.id = typedToken.id
      }
      if (typeof typedToken.role === "string") {
        session.user.role = typedToken.role
      }
      return session
    },
  },
})
