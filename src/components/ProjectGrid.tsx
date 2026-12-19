"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CategoryFilter } from "@/components/CategoryFilter";
import { PaginationControls } from "@/components/PaginationControls";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectListSkeleton } from "@/components/Skeletons";
import {
  getCachedProjects,
  saveListUrl,
  setCachedProjects,
} from "@/lib/projectsCache";
import type { IProject } from "@/lib/types";

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20];

function parsePage(value: string | null) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

function parsePageSize(value: string | null) {
  const n = Number(value);
  return PAGE_SIZE_OPTIONS.includes(n) ? n : 5;
}

type ProjectGridProps = {
  initialProjects?: IProject[];
};

export function ProjectGrid({ initialProjects = [] }: ProjectGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const category = searchParams.get("category") || "ALL";
  const page = parsePage(searchParams.get("page"));
  const pageSize = parsePageSize(searchParams.get("perPage"));

  const [projects, setProjects] = useState<IProject[]>(() => {
    if (initialProjects.length) return initialProjects;
    return getCachedProjects() || [];
  });
  const [loading, setLoading] = useState(() => {
    if (initialProjects.length) return false;
    return !(getCachedProjects()?.length);
  });
  const [error, setError] = useState("");
  const listTopRef = useRef<HTMLDivElement>(null);

  function updateQuery(next: {
    category?: string;
    page?: number;
    perPage?: number;
  }) {
    const params = new URLSearchParams(searchParams.toString());
    const nextCategory = next.category ?? category;
    const nextPage = next.page ?? page;
    const nextPerPage = next.perPage ?? pageSize;

    if (!nextCategory || nextCategory === "ALL") params.delete("category");
    else params.set("category", nextCategory);

    if (nextPage <= 1) params.delete("page");
    else params.set("page", String(nextPage));

    if (nextPerPage === 5) params.delete("perPage");
    else params.set("perPage", String(nextPerPage));

    const query = params.toString();
    const href = query ? `${pathname}?${query}` : pathname;
    saveListUrl(query ? `?${query}` : "");
    router.replace(href, { scroll: false });
  }

  useEffect(() => {
    saveListUrl(searchParams.toString() ? `?${searchParams.toString()}` : "");
  }, [searchParams]);

  useEffect(() => {
    const cached = getCachedProjects();
    if (cached?.length) {
      setProjects(cached);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const hasCache = projects.length > 0 || Boolean(getCachedProjects()?.length);
      if (!hasCache) setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/projects", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to load projects");
        }
        if (!cancelled) {
          setProjects(data);
          setCachedProjects(data);
        }
      } catch (err) {
        if (!cancelled && !hasCache) {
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
    // intentionally once on mount; cache avoids reload flash when returning
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    updateQuery({ category: next, page: 1 });
  }

  function handlePageSizeChange(size: number) {
    updateQuery({ perPage: size, page: 1 });
  }

  return (
    <div ref={listTopRef} className="scroll-mt-24 space-y-8">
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

      {loading && <ProjectListSkeleton count={3} />}

      {!loading && error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-black/20 bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-zinc-800">No projects yet</p>
          <p className="mt-2 text-sm text-zinc-500">
            Add projects from the admin panel to get started.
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
            onPageChange={(nextPage) => {
              updateQuery({ page: nextPage });
              listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            onPageSizeChange={handlePageSizeChange}
          />
        </>
      )}
    </div>
  );
}
