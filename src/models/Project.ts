import mongoose, { Schema, models, model } from "mongoose";
import type { IProject } from "@/lib/types";

export type { IProject } from "@/lib/types";
export {
  PROJECT_CATEGORIES,
  slugify,
  getProjectImageSrc,
} from "@/lib/types";

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true },
    longDescription: { type: String, required: true },
    category: { type: String, required: true },
    actNumber: { type: String, required: true },
    technologies: { type: [String], default: [] },
    features: { type: [String], default: [] },
    demoUrl: { type: String, default: "" },
    githubUrl: { type: String, default: "" },
    imageType: { type: String, enum: ["url", "base64"], required: true },
    imageUrl: { type: String, default: "" },
    imageBase64: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    liveUrlLabel: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Project =
  models.Project || model<IProject>("Project", ProjectSchema);
