"use client";

import { useState } from "react";
import { Navigation, Pagination, Thumbs, A11y, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/thumbs";

type ProjectGalleryProps = {
  images: string[];
  title: string;
};

export function ProjectGallery({ images, title }: ProjectGalleryProps) {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);

  if (!images.length) return null;

  return (
    <section className="project-gallery rounded-2xl border border-black bg-white p-4 shadow-[4px_4px_0_0_#000] sm:p-6">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-zinc-500">
            GALLERY
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-zinc-950">
            Project screenshots
          </h2>
        </div>
        <p className="text-xs font-semibold text-zinc-500">
          {images.length} image{images.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-black/15 bg-zinc-100">
        <Swiper
          modules={[Navigation, Pagination, Thumbs, A11y, Keyboard]}
          navigation
          pagination={{ clickable: true }}
          keyboard={{ enabled: true }}
          spaceBetween={0}
          thumbs={{
            swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
          }}
          className="project-gallery-main"
        >
          {images.map((src, index) => (
            <SwiperSlide key={`${index}-${src.slice(0, 32)}`}>
              <div className="aspect-[16/10] bg-zinc-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${title} gallery image ${index + 1}`}
                  className="h-full w-full object-contain bg-zinc-50"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {images.length > 1 && (
        <div className="mt-3">
          <Swiper
            modules={[Thumbs]}
            onSwiper={setThumbsSwiper}
            spaceBetween={10}
            slidesPerView={Math.min(images.length, 5)}
            watchSlidesProgress
            className="project-gallery-thumbs"
          >
            {images.map((src, index) => (
              <SwiperSlide key={`thumb-${index}-${src.slice(0, 32)}`}>
                <button
                  type="button"
                  className="block w-full overflow-hidden rounded-lg border border-black/15 bg-zinc-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${title} thumbnail ${index + 1}`}
                    className="aspect-[16/10] h-auto w-full object-cover"
                  />
                </button>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
    </section>
  );
}
