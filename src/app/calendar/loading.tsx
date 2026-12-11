export default function CalendarLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 animate-pulse">
      <div className="border-b border-rule pb-6">
        <div className="h-3 w-24 rounded bg-sand" />
        <div className="mt-2 h-9 w-72 max-w-full rounded bg-sand" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 rounded-xl border border-rule bg-cream" />
          ))}
        </div>
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="h-64 rounded-xl border border-rule bg-cream" />
          <div className="h-40 rounded-xl border border-rule bg-cream" />
        </div>
      </div>
    </div>
  )
}
