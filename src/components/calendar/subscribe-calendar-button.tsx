"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

export function SubscribeButton({ feedUrl }: { feedUrl: string }) {
  const [copied, setCopied] = useState(false)

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(feedUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can fail (permissions, insecure context); the URL
      // is still visible via the button's title for manual copying.
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      title={feedUrl}
      onClick={handleClick}
      className="rounded-full"
    >
      {copied ? "Link copied!" : "Subscribe (copy calendar link)"}
    </Button>
  )
}
