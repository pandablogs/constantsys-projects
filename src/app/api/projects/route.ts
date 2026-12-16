import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminPasswordFromRequest, verifyAdminPassword } from "@/lib/auth";
import { validateGalleryImages } from "@/lib/gallery";
import { normalizeGalleryImages, slugify } from "@/lib/types";
import { Project } from "@/models/Project";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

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

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const category = request.nextUrl.searchParams.get("category");
    const filter =
      category && category !== "ALL" ? { category } : {};

    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    return NextResponse.json(projects);
  } catch (error) {
    console.error("GET /api/projects", error);
    const message =
      error instanceof Error ? error.message : "Failed to fetch projects";
    return NextResponse.json(
      {
        error:
          message.includes("Server selection") || message.includes("timed out")
            ? "MongoDB connection timed out. In Atlas → Network Access, allow IP 0.0.0.0/0 (or Netlify IPs)."
            : "Failed to fetch projects. Check MONGODB_URI and Atlas network access.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifyAdminPassword(getAdminPasswordFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const imageError = validateImagePayload(body);
    if (imageError) {
      return NextResponse.json({ error: imageError }, { status: 400 });
    }

    const galleryError = validateGalleryImages(body.galleryImages);
    if (galleryError) {
      return NextResponse.json({ error: galleryError }, { status: 400 });
    }

    if (!body.title?.trim() || !body.shortDescription?.trim() || !body.longDescription?.trim()) {
      return NextResponse.json(
        { error: "Title, short description, and long description are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const baseSlug = slugify(body.slug || body.title);
    let slug = baseSlug;
    let counter = 1;
    while (await Project.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const count = await Project.countDocuments();
    const actNumber =
      body.actNumber?.trim() ||
      `ACT #${String(count + 1).padStart(2, "0")}`;

    const project = await Project.create({
      title: body.title.trim(),
      slug,
      shortDescription: body.shortDescription.trim(),
      longDescription: body.longDescription.trim(),
      category: body.category || "Next-Full-Stack",
      actNumber,
      technologies: Array.isArray(body.technologies) ? body.technologies : [],
      features: Array.isArray(body.features) ? body.features : [],
      demoUrl: body.demoUrl || "",
      githubUrl: body.githubUrl || "",
      imageType: body.imageType,
      imageUrl: body.imageType === "url" ? body.imageUrl : "",
      imageBase64: body.imageType === "base64" ? body.imageBase64 : "",
      galleryImages: normalizeGalleryImages(body.galleryImages),
      liveUrlLabel: body.liveUrlLabel || "",
      order: typeof body.order === "number" ? body.order : count,
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
