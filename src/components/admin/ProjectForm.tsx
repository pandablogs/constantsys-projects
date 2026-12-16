"use client";

import { FormEvent, useMemo, useState } from "react";
import { ImageCropper } from "@/components/admin/ImageCropper";
import { compressImageFile } from "@/lib/compressImage";
import {
  MAX_GALLERY_IMAGES,
  PROJECT_CATEGORIES,
  type IProject,
} from "@/lib/types";

const MAX_BYTES = 2 * 1024 * 1024;

export type ProjectFormValues = {
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  category: string;
  actNumber: string;
  technologies: string;
  features: string;
  demoUrl: string;
  githubUrl: string;
  liveUrlLabel: string;
  order: number;
  imageType: "url" | "base64";
  imageUrl: string;
  imageBase64: string;
};

type ProjectFormProps = {
  initial?: Partial<IProject>;
  password: string;
  submitLabel: string;
  onSuccess: () => void;
  projectId?: string;
};

function toFormValues(initial?: Partial<IProject>): ProjectFormValues {
  return {
    title: initial?.title || "",
    slug: initial?.slug || "",
    shortDescription: initial?.shortDescription || "",
    longDescription: initial?.longDescription || "",
    category: initial?.category || PROJECT_CATEGORIES[0],
    actNumber: initial?.actNumber || "",
    technologies: (initial?.technologies || []).join(", "),
    features: (initial?.features || []).join("\n"),
    demoUrl: initial?.demoUrl || "",
    githubUrl: initial?.githubUrl || "",
    liveUrlLabel: initial?.liveUrlLabel || "",
    order: initial?.order ?? 0,
    imageType: initial?.imageType || "url",
    imageUrl: initial?.imageUrl || "",
    imageBase64: initial?.imageBase64 || "",
  };
}

export function ProjectForm({
  initial,
  password,
  submitLabel,
  onSuccess,
  projectId,
}: ProjectFormProps) {
  const [values, setValues] = useState<ProjectFormValues>(() => toFormValues(initial));
  const [galleryImages, setGalleryImages] = useState<string[]>(
    () => initial?.galleryImages || []
  );
  const [galleryUrl, setGalleryUrl] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [fileName, setFileName] = useState("");
  const [rawUploadSrc, setRawUploadSrc] = useState("");

  const previewSrc = useMemo(() => {
    if (values.imageType === "base64") return values.imageBase64;
    return values.imageUrl;
  }, [values.imageBase64, values.imageType, values.imageUrl]);

  function update<K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function onFileChange(file: File | null) {
    setError("");
    if (!file) return;

    if (file.size > MAX_BYTES) {
      setError("Cover image must be 2MB or smaller");
      return;
    }

    try {
      const result = await compressImageFile(file, { maxWidth: 1800, quality: 0.9 });
      setRawUploadSrc(result);
      update("imageType", "base64");
      setFileName(file.name);
    } catch {
      setError("Failed to read image file");
    }
  }

  async function onGalleryFilesChange(fileList: FileList | null) {
    setError("");
    if (!fileList?.length) return;

    const remaining = MAX_GALLERY_IMAGES - galleryImages.length;
    if (remaining <= 0) {
      setError(`Gallery supports up to ${MAX_GALLERY_IMAGES} images`);
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    const next: string[] = [];

    for (const file of files) {
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" is larger than 2MB`);
        continue;
      }
      try {
        next.push(await compressImageFile(file));
      } catch {
        setError(`Failed to read "${file.name}"`);
      }
    }

    if (next.length) {
      setGalleryImages((prev) => [...prev, ...next].slice(0, MAX_GALLERY_IMAGES));
    }
  }

  function addGalleryUrl() {
    setError("");
    const url = galleryUrl.trim();
    if (!url) return;
    if (!(url.startsWith("http://") || url.startsWith("https://"))) {
      setError("Gallery URL must start with http:// or https://");
      return;
    }
    if (galleryImages.length >= MAX_GALLERY_IMAGES) {
      setError(`Gallery supports up to ${MAX_GALLERY_IMAGES} images`);
      return;
    }
    setGalleryImages((prev) => [...prev, url]);
    setGalleryUrl("");
  }

  function removeGalleryImage(index: number) {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  }

  function moveGalleryImage(index: number, direction: -1 | 1) {
    setGalleryImages((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        title: values.title.trim(),
        slug: values.slug.trim(),
        shortDescription: values.shortDescription.trim(),
        longDescription: values.longDescription.trim(),
        category: values.category,
        actNumber: values.actNumber.trim(),
        technologies: values.technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        features: values.features
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        demoUrl: values.demoUrl.trim(),
        githubUrl: values.githubUrl.trim(),
        liveUrlLabel: values.liveUrlLabel.trim(),
        order: Number(values.order) || 0,
        imageType: values.imageType,
        imageUrl: values.imageUrl.trim(),
        imageBase64: values.imageBase64,
        galleryImages,
      };

      const endpoint = projectId ? `/api/projects/${projectId}` : "/api/projects";
      const method = projectId ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to save project");
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-semibold text-zinc-700">Title</span>
          <input
            required
            value={values.title}
            onChange={(e) => update("title", e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-zinc-700">Slug (optional)</span>
          <input
            value={values.slug}
            onChange={(e) => update("slug", e.target.value)}
            placeholder="auto-from-title"
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-zinc-700">Act number</span>
          <input
            value={values.actNumber}
            onChange={(e) => update("actNumber", e.target.value)}
            placeholder="ACT #01"
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-zinc-700">Category</span>
          <select
            value={values.category}
            onChange={(e) => update("category", e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          >
            {PROJECT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-zinc-700">Order</span>
          <input
            type="number"
            value={values.order}
            onChange={(e) => update("order", Number(e.target.value))}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-semibold text-zinc-700">Short description</span>
          <textarea
            required
            rows={2}
            value={values.shortDescription}
            onChange={(e) => update("shortDescription", e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-semibold text-zinc-700">Long description</span>
          <textarea
            required
            rows={5}
            value={values.longDescription}
            onChange={(e) => update("longDescription", e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-semibold text-zinc-700">
            Technologies (comma separated)
          </span>
          <input
            value={values.technologies}
            onChange={(e) => update("technologies", e.target.value)}
            placeholder="Next.js, React, MongoDB"
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-semibold text-zinc-700">
            Features (one per line)
          </span>
          <textarea
            rows={4}
            value={values.features}
            onChange={(e) => update("features", e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-zinc-700">Demo URL</span>
          <input
            value={values.demoUrl}
            onChange={(e) => update("demoUrl", e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-zinc-700">GitHub URL</span>
          <input
            value={values.githubUrl}
            onChange={(e) => update("githubUrl", e.target.value)}
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>

        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-semibold text-zinc-700">Browser URL label</span>
          <input
            value={values.liveUrlLabel}
            onChange={(e) => update("liveUrlLabel", e.target.value)}
            placeholder="project.example.com"
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
        </label>
      </div>

      <div className="rounded-2xl border border-black/10 bg-[#fff7f8] p-4">
        <p className="mb-3 text-sm font-bold text-zinc-800">Cover image (card preview)</p>
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setRawUploadSrc("");
              update("imageType", "url");
            }}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
              values.imageType === "url"
                ? "border-black bg-black text-white"
                : "border-black/15 bg-white text-zinc-700"
            }`}
          >
            Image URL
          </button>
          <button
            type="button"
            onClick={() => update("imageType", "base64")}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
              values.imageType === "base64"
                ? "border-black bg-black text-white"
                : "border-black/15 bg-white text-zinc-700"
            }`}
          >
            Upload image (max 2MB)
          </button>
        </div>

        {values.imageType === "url" ? (
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-zinc-700">Image URL</span>
            <input
              required={values.imageType === "url"}
              value={values.imageUrl}
              onChange={(e) => {
                setRawUploadSrc("");
                update("imageUrl", e.target.value);
              }}
              placeholder="https://..."
              className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
            />
          </label>
        ) : (
          <div className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-zinc-700">Upload image</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => onFileChange(e.target.files?.[0] || null)}
                className="block w-full text-sm text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-black file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
              />
              {fileName && (
                <p className="text-xs text-zinc-500">Selected: {fileName}</p>
              )}
              {!values.imageBase64 && !rawUploadSrc && (
                <p className="text-xs text-amber-700">
                  Upload an image, then use the grid to crop it to the card ratio.
                </p>
              )}
            </label>

            {rawUploadSrc && (
              <ImageCropper
                imageSrc={rawUploadSrc}
                onCropped={(base64) => {
                  update("imageBase64", base64);
                  update("imageType", "base64");
                  setRawUploadSrc("");
                }}
                onCancel={() => {
                  setRawUploadSrc("");
                  setFileName("");
                }}
              />
            )}
          </div>
        )}

        {previewSrc && !rawUploadSrc && (
          <div className="mt-4 overflow-hidden rounded-xl border border-black/10">
            <p className="border-b border-black/5 bg-white px-3 py-2 text-xs font-semibold text-zinc-500">
              Card preview (16:10)
            </p>
            <div className="aspect-[16/10] bg-zinc-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewSrc}
                alt="Preview"
                className="h-full w-full object-cover object-top"
              />
            </div>
            {values.imageType === "base64" && values.imageBase64 && (
              <div className="border-t border-black/5 bg-white px-3 py-2">
                <button
                  type="button"
                  onClick={() => setRawUploadSrc(values.imageBase64)}
                  className="text-xs font-semibold text-zinc-600 underline-offset-2 hover:text-black hover:underline"
                >
                  Re-crop this image
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-black/10 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-zinc-800">Gallery images</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Up to {MAX_GALLERY_IMAGES} images for the detail-page carousel. Each max 2MB.
            </p>
          </div>
          <span className="rounded-full bg-[#ffe8ec] px-3 py-1 text-xs font-semibold text-[#8f3d4c]">
            {galleryImages.length}/{MAX_GALLERY_IMAGES}
          </span>
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-zinc-700">
            Upload multiple images
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={galleryImages.length >= MAX_GALLERY_IMAGES}
            onChange={(e) => {
              onGalleryFilesChange(e.target.files);
              e.target.value = "";
            }}
            className="block w-full text-sm text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-black file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white disabled:opacity-50"
          />
        </label>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={galleryUrl}
            onChange={(e) => setGalleryUrl(e.target.value)}
            placeholder="Or paste image URL and add"
            className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 outline-none focus:border-black"
          />
          <button
            type="button"
            onClick={addGalleryUrl}
            disabled={galleryImages.length >= MAX_GALLERY_IMAGES}
            className="shrink-0 rounded-xl border-2 border-black bg-white px-4 py-2.5 text-sm font-bold shadow-[3px_3px_0_0_#000] disabled:opacity-50"
          >
            Add URL
          </button>
        </div>

        {galleryImages.length > 0 && (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {galleryImages.map((src, index) => (
              <li
                key={`${index}-${src.slice(0, 24)}`}
                className="overflow-hidden rounded-xl border border-black/15 bg-zinc-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Gallery ${index + 1}`}
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="flex items-center justify-between gap-2 border-t border-black/10 bg-white px-2 py-2">
                  <span className="text-xs font-semibold text-zinc-500">
                    #{index + 1}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveGalleryImage(index, -1)}
                      disabled={index === 0}
                      className="rounded-lg border border-black/15 px-2 py-1 text-xs font-semibold disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveGalleryImage(index, 1)}
                      disabled={index === galleryImages.length - 1}
                      className="rounded-lg border border-black/15 px-2 py-1 text-xs font-semibold disabled:opacity-40"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(index)}
                      className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving || (values.imageType === "base64" && !values.imageBase64)}
        className="rounded-xl border-2 border-black bg-black px-5 py-2.5 text-sm font-bold text-white shadow-[4px_4px_0_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_0_#000] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
