"use client";

import { PROJECT_CATEGORIES } from "@/lib/types";

type CategoryFilterProps = {
  active: string;
  onChange: (category: string) => void;
};

const FILTERS = ["ALL", ...PROJECT_CATEGORIES];

export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {FILTERS.map((category) => {
        const isActive = active === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? "border-black bg-black text-white shadow-[3px_3px_0_0_#000]"
                : "border-black/15 bg-[#ffe8ec] text-zinc-800 hover:border-black/40"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
