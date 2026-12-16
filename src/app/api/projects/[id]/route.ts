import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminPasswordFromRequest, verifyAdminPassword } from "@/lib/auth";
import { validateGalleryImages } from "@/lib/gallery";
import { normalizeGalleryImages, slugify } from "@/lib/types";
import { Project } from "@/models/Project";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

type RouteContext = { params: Promise<{ id: string }> };

function validateImagePayload(body: {
  imageType?: string;
  imageUrl?: string;
  imageBase64?: string;
}) {
  if (body.imageType === "url") {
    if (!body.imageUrl?.trim()) {
      return "Image URL is required when using URL mode";
    }
    return null;
  }

  if (body.imageType === "base64") {
    if (!body.imageBase64?.trim()) {
      return "Uploaded image is required when using upload mode";
    }
    const raw = body.imageBase64.includes(",")
      ? body.imageBase64.split(",")[1]
      : body.imageBase64;
    const size = Math.ceil((raw.length * 3) / 4);
    if (size > MAX_IMAGE_BYTES) {
      return "Image must be 2MB or smaller";
    }
    return null;
  }

  return "imageType must be url or base64";
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    await connectDB();

    const project =
      (await Project.findById(id).lean()) ||
      (await Project.findOne({ slug: id }).lean());

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error("GET /api/projects/[id]", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    if (!verifyAdminPassword(getAdminPasswordFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const imageError = validateImagePayload(body);
    if (imageError) {
      return NextResponse.json({ error: imageError }, { status: 400 });
    }

    const galleryError = validateGalleryImages(body.galleryImages);
    if (galleryError) {
      return NextResponse.json({ error: galleryError }, { status: 400 });
    }

    await connectDB();

    const existing = await Project.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    let slug = slugify(body.slug || body.title || existing.slug);
    if (slug !== existing.slug) {
      let counter = 1;
      const baseSlug = slug;
      while (await Project.exists({ slug, _id: { $ne: id } })) {
        slug = `${baseSlug}-${counter++}`;
      }
    }

    existing.title = body.title?.trim() || existing.title;
    existing.slug = slug;
    existing.shortDescription = body.shortDescription?.trim() || existing.shortDescription;
    existing.longDescription = body.longDescription?.trim() || existing.longDescription;
    existing.category = body.category || existing.category;
    existing.actNumber = body.actNumber?.trim() || existing.actNumber;
    existing.technologies = Array.isArray(body.technologies)
      ? body.technologies
      : existing.technologies;
    existing.features = Array.isArray(body.features) ? body.features : existing.features;
    existing.demoUrl = body.demoUrl ?? existing.demoUrl;
    existing.githubUrl = body.githubUrl ?? existing.githubUrl;
    existing.imageType = body.imageType;
    existing.imageUrl = body.imageType === "url" ? body.imageUrl : "";
    existing.imageBase64 = body.imageType === "base64" ? body.imageBase64 : "";
    existing.galleryImages = normalizeGalleryImages(body.galleryImages);
    existing.liveUrlLabel = body.liveUrlLabel ?? existing.liveUrlLabel;
    if (typeof body.order === "number") existing.order = body.order;

    await existing.save();
    return NextResponse.json(existing);
  } catch (error) {
    console.error("PUT /api/projects/[id]", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    if (!verifyAdminPassword(getAdminPasswordFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await connectDB();

    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/projects/[id]", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
