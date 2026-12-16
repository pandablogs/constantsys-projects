"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ConfirmModal } from "@/components/ConfirmModal";
import { PaginationControls } from "@/components/PaginationControls";
import { ProjectForm } from "@/components/admin/ProjectForm";
import type { IProject } from "@/lib/types";

const PASSWORD_KEY = "portfolio_admin_password";
const ADMIN_PAGE_SIZE_OPTIONS = [10, 15, 20];

type PendingAction =
  | { type: "delete"; projectId: string; title: string }
  | { type: "seed" }
  | null;

export function AdminPanel() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [projects, setProjects] = useState<IProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<IProject | null>(null);
  const [pending, setPending] = useState<PendingAction>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const saved = sessionStorage.getItem(PASSWORD_KEY);
    if (saved) {
      setPassword(saved);
      setUnlocked(true);
    }
  }, []);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/projects", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to load projects");
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (unlocked) loadProjects();
  }, [unlocked, loadProjects]);

  function unlock(event: FormEvent) {
    event.preventDefault();
    if (!password.trim()) {
      setError("Enter admin password");
      return;
    }
    sessionStorage.setItem(PASSWORD_KEY, password);
    setUnlocked(true);
    setError("");
  }

  async function runSeed() {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/seed", {
        method: "POST",
        headers: { "x-admin-password": password },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Seed failed");
      setMessage(data.message);
      setPending(null);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Seed failed");
      setPending(null);
    } finally {
      setBusy(false);
    }
  }

  async function runDelete(id: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        headers: { "x-admin-password": password },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Delete failed");
      setMessage("Project deleted");
      setPending(null);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
      setPending(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirm() {
    if (!pending) return;
    if (pending.type === "seed") {
      await runSeed();
      return;
    }
    await runDelete(pending.projectId);
  }

  const totalPages = Math.max(1, Math.ceil(projects.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedProjects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return projects.slice(start, start + pageSize);
  }, [projects, currentPage, pageSize]);

  function handlePageSizeChange(size: number) {
    setPageSize(size);
    setPage(1);
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-black bg-white p-6 shadow-[6px_6px_0_0_#000]">
        <h2 className="text-xl font-extrabold text-zinc-950">Admin access</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Enter the admin password to manage projects.
        </p>
        <form onSubmit={unlock} className="mt-5 space-y-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 outline-none focus:border-black"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-xl border-2 border-black bg-black py-2.5 text-sm font-bold text-white"
          >
            Unlock
          </button>
        </form>
      </div>
    );
  }

  if (mode === "create") {
    return (
      <div className="rounded-2xl border border-black bg-white p-6 shadow-[6px_6px_0_0_#000]">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Add project</h2>
          <button
            type="button"
            onClick={() => setMode("list")}
            className="text-sm font-semibold text-zinc-600 hover:text-black"
          >
            ← Back
          </button>
        </div>
        <ProjectForm
          password={password}
          submitLabel="Create project"
          onSuccess={() => {
            setMode("list");
            setMessage("Project created");
            loadProjects();
          }}
        />
      </div>
    );
  }

  if (mode === "edit" && editing) {
    return (
      <div className="rounded-2xl border border-black bg-white p-6 shadow-[6px_6px_0_0_#000]">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Edit project</h2>
          <button
            type="button"
            onClick={() => {
              setMode("list");
              setEditing(null);
            }}
            className="text-sm font-semibold text-zinc-600 hover:text-black"
          >
            ← Back
          </button>
        </div>
        <ProjectForm
          initial={editing}
          projectId={editing._id}
          password={password}
          submitLabel="Save changes"
          onSuccess={() => {
            setMode("list");
            setEditing(null);
            setMessage("Project updated");
            loadProjects();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-950">Manage projects</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Add, edit, or remove portfolio entries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPending({ type: "seed" })}
            className="rounded-xl border border-black/20 bg-white px-4 py-2 text-sm font-semibold"
          >
            Seed samples
          </button>
          <button
            type="button"
            onClick={() => setMode("create")}
            className="rounded-xl border-2 border-black bg-black px-4 py-2 text-sm font-bold text-white shadow-[3px_3px_0_0_#000]"
          >
            + Add project
          </button>
        </div>
      </div>

      {message && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-black bg-white shadow-[6px_6px_0_0_#000]">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-zinc-500">Loading...</p>
        ) : projects.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-zinc-500">
            No projects yet. Create one or seed samples.
          </p>
        ) : (
          <ul className="divide-y divide-black/10">
            {pagedProjects.map((project) => (
              <li
                key={project._id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-zinc-950">{project.title}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {project.actNumber} · {project.category} · /{project.slug}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(project);
                      setMode("edit");
                    }}
                    className="rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPending({
                        type: "delete",
                        projectId: project._id,
                        title: project.title,
                      })
                    }
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!loading && projects.length > 0 && (
        <PaginationControls
          page={currentPage}
          pageSize={pageSize}
          totalItems={projects.length}
          pageSizeOptions={ADMIN_PAGE_SIZE_OPTIONS}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      <ConfirmModal
        open={pending?.type === "delete"}
        title="Delete this project?"
        description={
          pending?.type === "delete"
            ? `“${pending.title}” will be removed from the portfolio. This can’t be undone.`
            : undefined
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        busy={busy}
        onConfirm={handleConfirm}
        onCancel={() => !busy && setPending(null)}
      />

      <ConfirmModal
        open={pending?.type === "seed"}
        title="Replace with sample projects?"
        description="This deletes all current projects and loads the sample set."
        confirmLabel="Seed samples"
        cancelLabel="Cancel"
        tone="default"
        busy={busy}
        onConfirm={handleConfirm}
        onCancel={() => !busy && setPending(null)}
      />
    </div>
  );
}
