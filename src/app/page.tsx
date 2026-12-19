import { Suspense } from "react";
import { ProjectGrid } from "@/components/ProjectGrid";
import { ProjectListSkeleton } from "@/components/Skeletons";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="mb-10 max-w-2xl">
        <p className="text-[11px] font-bold tracking-[0.22em] text-zinc-500">
          SELECTED WORK
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
          Products built with clarity, not noise.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-zinc-600">
          Browse shipped projects across AI SaaS, MERN, and Next.js stacks.
          Open any card for a deeper walkthrough.
        </p>
      </section>

      <Suspense fallback={<ProjectListSkeleton count={3} />}>
        <ProjectGrid />
      </Suspense>
    </div>
  );
}
