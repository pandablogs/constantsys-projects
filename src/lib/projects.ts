import { connectDB } from "@/lib/mongodb";
import type { IProject } from "@/lib/types";
import { Project } from "@/models/Project";

export async function getProjects(): Promise<IProject[]> {
  await connectDB();
  const projects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(projects));
}

export async function getProjectBySlug(slug: string): Promise<IProject | null> {
  await connectDB();
  const project = await Project.findOne({ slug }).lean();
  return project ? JSON.parse(JSON.stringify(project)) : null;
}
