export default function EventsLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 animate-pulse">
      <div className="h-3 w-32 rounded bg-sand" />
      <div className="mt-2 h-9 w-80 max-w-full rounded bg-sand" />
      <div className="mt-6 h-9 w-full max-w-sm rounded-lg bg-sand" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-80 rounded-xl border border-rule bg-cream">
            <div className="h-44 w-full rounded-t-xl bg-sand" />
            <div className="space-y-2 p-5">
              <div className="h-3 w-20 rounded bg-sand" />
              <div className="h-5 w-3/4 rounded bg-sand" />
              <div className="h-3 w-1/2 rounded bg-sand" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
