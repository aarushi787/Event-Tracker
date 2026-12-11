"use client"

import { useEffect, useState } from "react"
import { BellPlus, BellOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { subscribePushAction, unsubscribePushAction } from "@/lib/actions/push-subscription"

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")
  const rawData = atob(base64)
  const output = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) {
    output[i] = rawData.charCodeAt(i)
  }
  return output
}

type SubscriptionState = "unsupported" | "loading" | "subscribed" | "unsubscribed"

function isPushSupported(): boolean {
  return typeof navigator !== "undefined" && "serviceWorker" in navigator && "PushManager" in window
}

export function PushSubscribeButton() {
  const [state, setState] = useState<SubscriptionState>(() =>
    isPushSupported() ? "loading" : "unsupported"
  )

  useEffect(() => {
    if (!isPushSupported()) return

    let cancelled = false
    navigator.serviceWorker.register("/sw.js").then(async (registration) => {
      const existing = await registration.pushManager.getSubscription()
      if (!cancelled) {
        setState(existing ? "subscribed" : "unsubscribed")
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubscribe() {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    if (!publicKey) {
      setState("unsupported")
      return
    }

    const permission = await Notification.requestPermission()
    if (permission !== "granted") return

    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    })

    const json = subscription.toJSON()
    const result = await subscribePushAction({
      endpoint: json.endpoint,
      p256dh: json.keys?.p256dh,
      auth: json.keys?.auth,
    })

    if (result.ok) {
      setState("subscribed")
    }
  }

  async function handleUnsubscribe() {
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    if (subscription) {
      await unsubscribePushAction(subscription.endpoint)
      await subscription.unsubscribe()
    }
    setState("unsubscribed")
  }

  if (state === "unsupported") return null
  if (state === "loading") return null

  return state === "subscribed" ? (
    <Button
      variant="ghost"
      size="icon"
      title="Disable push notifications"
      aria-label="Disable push notifications"
      className="rounded-full text-stone hover:bg-sand hover:text-ink"
      onClick={handleUnsubscribe}
    >
      <BellOff className="size-4" />
    </Button>
  ) : (
    <Button
      variant="ghost"
      size="icon"
      title="Enable push notifications"
      aria-label="Enable push notifications"
      className="rounded-full text-stone hover:bg-sand hover:text-ink"
      onClick={handleSubscribe}
    >
      <BellPlus className="size-4" />
    </Button>
  )
}
