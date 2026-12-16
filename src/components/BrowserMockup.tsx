type BrowserMockupProps = {
  src: string;
  urlLabel?: string;
  alt?: string;
  showLive?: boolean;
  className?: string;
};

export function BrowserMockup({
  src,
  urlLabel = "preview",
  alt = "Project preview",
  showLive = true,
  className = "",
}: BrowserMockupProps) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-black bg-white shadow-[4px_4px_0_0_#000] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-black/10 bg-[#f3f3f3] px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-black/10 bg-white px-2.5 py-1 text-[11px] text-zinc-600">
          <span className="truncate font-medium">{urlLabel}</span>
          {showLive && (
            <span className="ml-auto shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-emerald-700">
              LIVE
            </span>
          )}
        </div>
      </div>
      <div className="relative aspect-[16/10] bg-zinc-100">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">
            No preview image
          </div>
        )}
      </div>
    </div>
  );
}
