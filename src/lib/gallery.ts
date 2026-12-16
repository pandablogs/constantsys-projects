import { MAX_GALLERY_IMAGES, normalizeGalleryImages } from "@/lib/types";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function validateGalleryImages(images: unknown): string | null {
  const list = normalizeGalleryImages(images);
  if (!Array.isArray(images)) {
    return null;
  }
  if (images.length > MAX_GALLERY_IMAGES) {
    return `Gallery supports up to ${MAX_GALLERY_IMAGES} images`;
  }

  for (const image of list) {
    if (image.startsWith("http://") || image.startsWith("https://")) {
      continue;
    }
    if (!image.startsWith("data:image/")) {
      return "Gallery images must be URLs or uploaded image data";
    }
    const raw = image.includes(",") ? image.split(",")[1] : image;
    const size = Math.ceil((raw.length * 3) / 4);
    if (size > MAX_IMAGE_BYTES) {
      return "Each gallery image must be 2MB or smaller";
    }
  }

  return null;
}
