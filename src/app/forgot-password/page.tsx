"use client"

import { useActionState } from "react"
import Link from "next/link"
import { forgotPasswordAction, type ForgotPasswordResult } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: ForgotPasswordResult = {}

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
    initialState
  )

  return (
    <div className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-4 py-16">
      <h1 className="text-2xl font-bold tracking-tight">Reset your password</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Enter your account email and we&apos;ll generate a reset link.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Generating link…" : "Send reset link"}
        </Button>
      </form>

      {state.resetUrl && (
        <div className="mt-6 rounded-md border bg-muted/50 p-4 text-sm">
          <p className="font-medium">Development mode: no email is sent.</p>
          <p className="mt-1 text-muted-foreground">Use this link to reset the password:</p>
          <Link
            href={state.resetUrl}
            className="mt-1 block break-all text-primary underline underline-offset-4"
          >
            {state.resetUrl}
          </Link>
        </div>
      )}

      {!state.resetUrl && state.error === undefined && (
        <p className="mt-4 text-xs text-muted-foreground">
          If that email has an account, a reset link will appear here (dev mode — no
          email is sent yet).
        </p>
      )}
    </div>
  )
}
