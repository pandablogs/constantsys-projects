import type { IProject } from "@/lib/types";

const LIST_URL_KEY = "portfolio_list_url";

// In-memory only: survives client-side navigation (instant "back") but is
// cleared on a full page reload, so the loading skeleton shows on refresh.
let memoryProjects: IProject[] | null = null;

export function getCachedProjects(): IProject[] | null {
  if (typeof window === "undefined") return null;
  return memoryProjects;
}

export function setCachedProjects(projects: IProject[]) {
  if (typeof window === "undefined") return;
  memoryProjects = projects;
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
