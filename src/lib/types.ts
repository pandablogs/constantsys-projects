export const PROJECT_CATEGORIES = [
  "AI / Full-Stack SaaS",
  "MERN-Full-Stack",
  "Next-Full-Stack",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export interface IProject {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  category: ProjectCategory | string;
  actNumber: string;
  technologies: string[];
  features: string[];
  demoUrl?: string;
  githubUrl?: string;
  imageType: "url" | "base64";
  imageUrl?: string;
  imageBase64?: string;
  liveUrlLabel?: string;
  order: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getProjectImageSrc(
  project: Pick<IProject, "imageType" | "imageUrl" | "imageBase64">
) {
  if (project.imageType === "base64" && project.imageBase64) {
    return project.imageBase64.startsWith("data:")
      ? project.imageBase64
      : `data:image/jpeg;base64,${project.imageBase64}`;
  }
  return project.imageUrl || "";
}
