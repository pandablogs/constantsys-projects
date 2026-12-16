"use client";

import { useMemo, useState } from "react";
import { CategoryFilter } from "@/components/CategoryFilter";
import { ProjectCard } from "@/components/ProjectCard";
import type { IProject } from "@/lib/types";

type ProjectGridProps = {
  projects: IProject[];
};

export function ProjectGrid({ projects }: ProjectGridProps) {
  const [category, setCategory] = useState("ALL");

  const filtered = useMemo(() => {
    if (category === "ALL") return projects;
    return projects.filter((project) => project.category === category);
  }, [category, projects]);

  return (
    <div className="space-y-8">
      <CategoryFilter active={category} onChange={setCategory} />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/20 bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-zinc-800">No projects yet</p>
          <p className="mt-2 text-sm text-zinc-500">
            Add projects from the admin panel or seed sample data.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {filtered.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
