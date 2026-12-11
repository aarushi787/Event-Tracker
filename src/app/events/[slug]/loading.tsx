export default function EventDetailLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 animate-pulse">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="h-64 w-full rounded-2xl bg-sand sm:h-80" />
          <div className="mt-6 h-5 w-40 rounded bg-sand" />
          <div className="mt-3 h-9 w-3/4 rounded bg-sand" />
          <div className="mt-2 h-4 w-56 rounded bg-sand" />
          <div className="mt-6 h-48 rounded-xl border border-rule bg-cream" />
        </div>
        <div className="lg:col-span-1">
          <div className="h-56 rounded-xl border border-rule bg-cream" />
        </div>
      </div>
    </div>
  )
}
