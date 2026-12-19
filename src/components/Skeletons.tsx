function Bar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-full bg-zinc-200 ${className}`} />;
}

export function Spinner({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-2xl border border-black bg-white px-5 py-4 shadow-[4px_4px_0_0_#000]">
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-[3px] border-zinc-300 border-t-black"
      />
      <span className="text-sm font-bold text-zinc-900">{label}</span>
    </div>
  );
}

function BrowserSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-black/20 bg-white">
      <div className="flex items-center gap-3 border-b border-black/10 bg-[#f3f3f3] px-3 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
        </div>
        <Bar className="h-5 flex-1" />
      </div>
      <div className="aspect-[16/10] animate-pulse bg-zinc-100" />
    </div>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-black/20 bg-white shadow-[6px_6px_0_0_rgba(0,0,0,0.15)]"
    >
      <div className="grid gap-8 p-6 lg:grid-cols-[1.05fr_0.95fr] lg:p-8">
        <div className="flex flex-col">
          <div className="mb-4 flex gap-2">
            <Bar className="h-6 w-20" />
            <Bar className="h-6 w-32" />
          </div>
          <Bar className="h-8 w-4/5" />
          <Bar className="mt-2 h-8 w-3/5" />
          <Bar className="mt-5 h-4 w-full" />
          <Bar className="mt-2 h-4 w-11/12" />
          <Bar className="mt-2 h-4 w-2/3" />
          <Bar className="mt-7 h-3 w-40" />
          <div className="mt-3 flex flex-wrap gap-2">
            {["w-16", "w-20", "w-14", "w-24", "w-18", "w-22"].map((w, i) => (
              <Bar key={i} className={`h-6 ${w}`} />
            ))}
          </div>
          <div className="mt-8 flex gap-3">
            <Bar className="h-11 w-36 rounded-xl" />
            <Bar className="h-11 w-28 rounded-xl" />
            <Bar className="h-11 w-32 rounded-xl" />
          </div>
        </div>
        <BrowserSkeleton />
      </div>
    </div>
  );
}

export function ProjectListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-8" role="status" aria-label="Loading projects">
      <Spinner label="Loading projects..." />
      {Array.from({ length: count }).map((_, i) => (
        <ProjectCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProjectDetailSkeleton() {
  return (
    <div
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14"
      role="status"
      aria-label="Loading project"
    >
      <Spinner label="Loading project..." />
      <div className="mt-6">
        <ProjectCardSkeleton />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-black/20 bg-white p-6 sm:p-8">
          <Bar className="h-6 w-48" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Bar key={i} className={`mt-3 h-4 ${i % 3 === 2 ? "w-2/3" : "w-full"}`} />
          ))}
        </div>
        <div className="rounded-2xl border border-black/20 bg-white p-6 sm:p-8">
          <Bar className="h-3 w-40" />
          <div className="mt-4 flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Bar key={i} className="h-7 w-20" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul className="divide-y divide-black/10" role="status" aria-label="Loading projects">
      <li className="px-5 py-4">
        <Spinner label="Loading projects..." />
      </li>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center justify-between gap-3 px-5 py-4">
          <div className="min-w-0 flex-1">
            <Bar className="h-4 w-2/3" />
            <Bar className="mt-2 h-3 w-1/2" />
          </div>
          <div className="flex gap-2">
            <Bar className="h-7 w-12 rounded-lg" />
            <Bar className="h-7 w-12 rounded-lg" />
            <Bar className="h-7 w-14 rounded-lg" />
          </div>
        </li>
      ))}
    </ul>
  );
}
