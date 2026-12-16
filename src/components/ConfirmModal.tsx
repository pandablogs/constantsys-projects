"use client";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  const confirmClasses =
    tone === "danger"
      ? "border-2 border-black bg-[#ffe4ea] text-[#9a3b4a] shadow-[4px_4px_0_0_#000]"
      : "border-2 border-black bg-black text-white shadow-[4px_4px_0_0_#000]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-black bg-white p-6 shadow-[6px_6px_0_0_#000]"
        onClick={(event) => event.stopPropagation()}
      >
        <h3
          id="confirm-modal-title"
          className="text-xl font-extrabold tracking-tight text-zinc-950"
        >
          {title}
        </h3>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">{description}</p>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-xl border border-black/20 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-black/40 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_0_#000] disabled:opacity-60 ${confirmClasses}`}
          >
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
