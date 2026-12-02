// Shown instantly while the next page loads, so a tap never feels stuck.
export default function StorefrontLoading() {
  return (
    <div className="min-h-[70vh]">
      <div className="ink-band relative h-56 overflow-hidden sm:h-64">
        <div className="mx-auto flex h-full max-w-7xl flex-col justify-center gap-4 px-6 lg:px-8">
          <div className="h-10 w-2/3 max-w-md animate-pulse rounded-xl bg-white/10" />
          <div className="h-4 w-1/2 max-w-sm animate-pulse rounded-lg bg-white/10" />
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-3xl bg-[var(--bg-soft)]" />
        ))}
      </div>
      <div className="fixed left-0 right-0 top-0 z-[60] h-0.5 overflow-hidden">
        <div className="h-full w-1/3 animate-[loadbar_1.1s_ease-in-out_infinite] bg-red-600" />
      </div>
    </div>
  );
}
