"use client";

import { useEffect, useMemo, useState } from "react";
import { CategoryFilter } from "@/components/CategoryFilter";
import { ProjectCard } from "@/components/ProjectCard";
import type { IProject } from "@/lib/types";

type ProjectGridProps = {
  initialProjects?: IProject[];
};

export function ProjectGrid({ initialProjects = [] }: ProjectGridProps) {
  const [projects, setProjects] = useState<IProject[]>(initialProjects);
  const [category, setCategory] = useState("ALL");
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/projects", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to load projects");
        }
        if (!cancelled) setProjects(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load projects. Check MongoDB Atlas network access (allow 0.0.0.0/0) and MONGODB_URI."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (category === "ALL") return projects;
    return projects.filter((project) => project.category === category);
  }, [category, projects]);

  return (
    <div className="space-y-8">
      <CategoryFilter active={category} onChange={setCategory} />

      {loading && (
        <div className="rounded-2xl border border-black/10 bg-white px-6 py-12 text-center text-sm text-zinc-500">
          Loading projects...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-black/20 bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-zinc-800">No projects yet</p>
          <p className="mt-2 text-sm text-zinc-500">
            Add projects from the admin panel or seed sample data.
          </p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-8">
          {filtered.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
