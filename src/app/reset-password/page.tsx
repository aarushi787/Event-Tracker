"use client"

import { Suspense, useActionState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { resetPasswordAction, type ActionResult } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: ActionResult = {}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  )
}

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState)

  if (!token) {
    return (
      <div className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-4 py-16">
        <h1 className="text-2xl font-bold tracking-tight">Missing reset token</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Request a new link from the{" "}
          <Link href="/forgot-password" className="text-primary underline underline-offset-4">
            forgot password
          </Link>{" "}
          page.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-4 py-16">
      <h1 className="text-2xl font-bold tracking-tight">Set a new password</h1>

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="token" value={token} />

        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <p className="text-xs text-muted-foreground">At least 8 characters.</p>
        </div>

        {state.error && <p className="text-sm text-destructive">{state.error}</p>}

        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Saving…" : "Reset password"}
        </Button>
      </form>

      <p className="mt-4 text-sm text-muted-foreground">
        <Link href="/login" className="text-primary underline underline-offset-4">
          Back to login
        </Link>
      </p>
    </div>
  )
}
