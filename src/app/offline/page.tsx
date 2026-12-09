import Link from "next/link"

export const metadata = {
  title: "Offline | Pune AI Events",
}

export default function OfflinePage() {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <span className="w-12 h-12 rounded-full bg-terracotta-soft text-terracotta flex items-center justify-center font-serif text-2xl italic">
        P
      </span>
      <h1 className="mt-6 text-2xl font-serif text-ink">You&apos;re offline</h1>
      <p className="mt-2 text-sm text-stone">
        This page hasn&apos;t been saved for offline viewing yet. Reconnect
        and try again, or revisit pages you&apos;ve already opened.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full border border-rule px-4 py-2 text-sm text-ink hover:bg-sand"
      >
        Back to home
      </Link>
    </div>
  )
}
