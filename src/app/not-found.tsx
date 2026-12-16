import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <p className="text-[11px] font-bold tracking-[0.22em] text-zinc-500">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-zinc-950">Page not found</h1>
      <p className="mt-3 text-sm text-zinc-600">
        That project may have been removed or the link is incorrect.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl border-2 border-black bg-black px-5 py-2.5 text-sm font-bold text-white"
      >
        Back home
      </Link>
    </div>
  );
}
