import type { IProject } from "@/lib/types";

const CACHE_KEY = "portfolio_projects_cache_v1";
const LIST_URL_KEY = "portfolio_list_url";

export function getCachedProjects(): IProject[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function setCachedProjects(projects: IProject[]) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore quota errors (large base64 galleries)
  }
}

export function saveListUrl(search: string) {
  if (typeof window === "undefined") return;
  const path = search ? `/${search.startsWith("?") ? search : `?${search}`}` : "/";
  sessionStorage.setItem(LIST_URL_KEY, path === "/?" ? "/" : path);
}

export function getSavedListUrl() {
  if (typeof window === "undefined") return "/";
  return sessionStorage.getItem(LIST_URL_KEY) || "/";
}
