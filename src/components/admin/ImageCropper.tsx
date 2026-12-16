"use client";

import { useCallback, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import { getCroppedImageBase64 } from "@/lib/cropImage";

/** Matches BrowserMockup preview frame */
export const PREVIEW_ASPECT = 16 / 10;

type ImageCropperProps = {
  imageSrc: string;
  onCropped: (base64: string) => void;
  onCancel: () => void;
};

export function ImageCropper({ imageSrc, onCropped, onCancel }: ImageCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  async function applyCrop() {
    if (!croppedAreaPixels) return;
    setApplying(true);
    setError("");
    try {
      const base64 = await getCroppedImageBase64(imageSrc, croppedAreaPixels);
      onCropped(base64);
    } catch {
      setError("Could not crop image. Try another file.");
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-black/15 bg-white p-4">
      <div>
        <p className="text-sm font-bold text-zinc-900">Frame your preview</p>
        <p className="mt-1 text-xs text-zinc-500">
          Drag to reposition and use zoom so the important part fits the card
          ratio (16:10). Grid lines help align the shot.
        </p>
      </div>

      <div className="relative h-72 overflow-hidden rounded-xl border border-black/10 bg-zinc-900 sm:h-80">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={PREVIEW_ASPECT}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
          showGrid
          objectFit="horizontal-cover"
        />
      </div>

      <label className="block space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-600">
          <span>Zoom</span>
          <span>{zoom.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full accent-black"
        />
      </label>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={applyCrop}
          disabled={applying || !croppedAreaPixels}
          className="rounded-xl border-2 border-black bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
        >
          {applying ? "Applying..." : "Apply crop"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-black/20 bg-white px-4 py-2 text-sm font-semibold text-zinc-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
