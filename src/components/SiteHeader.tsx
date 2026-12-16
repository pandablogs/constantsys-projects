import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-black/10 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/">
          <h1 className="text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl">
            Project Portfolio
          </h1>
        </Link>
        <Link
          href="/"
          className="rounded-full border border-black/10 px-3.5 py-1.5 text-sm font-semibold text-zinc-700 transition hover:border-black/30"
        >
          Projects
        </Link>
      </div>
    </header>
  );
}
