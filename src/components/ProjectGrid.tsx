"use client";

import { useEffect, useMemo, useState } from "react";
import { CategoryFilter } from "@/components/CategoryFilter";
import { PaginationControls } from "@/components/PaginationControls";
import { ProjectCard } from "@/components/ProjectCard";
import type { IProject } from "@/lib/types";

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20];

type ProjectGridProps = {
  initialProjects?: IProject[];
};

export function ProjectGrid({ initialProjects = [] }: ProjectGridProps) {
  const [projects, setProjects] = useState<IProject[]>(initialProjects);
  const [category, setCategory] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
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

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  function handleCategoryChange(next: string) {
    setCategory(next);
    setPage(1);
  }

  function handlePageSizeChange(size: number) {
    setPageSize(size);
    setPage(1);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <CategoryFilter active={category} onChange={handleCategoryChange} />
        {!loading && !error && filtered.length > 0 && (
          <label className="flex items-center gap-2 self-start text-sm text-zinc-600 lg:self-auto">
            <span className="font-semibold">Per page</span>
            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-sm font-semibold text-zinc-900 outline-none focus:border-black"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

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
        <>
          <div className="space-y-8">
            {paged.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>

          <PaginationControls
            page={currentPage}
            pageSize={pageSize}
            totalItems={filtered.length}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </>
      )}
    </div>
  );
}
