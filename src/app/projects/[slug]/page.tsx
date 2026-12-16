import { notFound } from "next/navigation";
import { BackToProjectsLink } from "@/components/BackToProjectsLink";
import { BrowserMockup } from "@/components/BrowserMockup";
import { ProjectGallery } from "@/components/ProjectGallery";
import { getProjectBySlug } from "@/lib/projects";
import { getProjectImageSrc } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  try {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);
    if (!project) return { title: "Project not found" };
    return {
      title: `${project.title} | Project Portfolio`,
      description: project.shortDescription,
    };
  } catch {
    return { title: "Project Portfolio" };
  }
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let project = null;
  let loadError = "";

  try {
    project = await getProjectBySlug(slug);
  } catch (error) {
    console.error(error);
    loadError =
      "Could not load this project. Check MongoDB Atlas network access (allow 0.0.0.0/0) and MONGODB_URI on Netlify.";
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-lg font-extrabold text-zinc-950">Database connection failed</p>
        <p className="mt-3 text-sm text-zinc-600">{loadError}</p>
        <BackToProjectsLink className="mt-6 inline-block text-sm font-semibold underline">
          ← Back home
        </BackToProjectsLink>
      </div>
    );
  }

  if (!project) notFound();

  const imageSrc = getProjectImageSrc(project);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <BackToProjectsLink className="inline-flex items-center text-sm font-semibold text-zinc-600 transition hover:text-black" />

      <article className="mt-6 overflow-hidden rounded-2xl border border-black bg-white shadow-[6px_6px_0_0_#000]">
        <div className="grid gap-8 p-6 lg:grid-cols-[1.05fr_0.95fr] lg:p-10">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-black px-3 py-1 text-xs font-bold tracking-wide text-white">
                {project.actNumber}
              </span>
              <span className="rounded-full bg-[#ffe4ea] px-3 py-1 text-xs font-semibold text-[#9a3b4a]">
                {project.category}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-zinc-950 sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-zinc-600">
              {project.shortDescription}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border-2 border-black bg-white px-5 py-2.5 text-sm font-bold shadow-[4px_4px_0_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_0_#000]"
                >
                  Launch Demo
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border-2 border-black bg-white px-5 py-2.5 text-sm font-bold shadow-[4px_4px_0_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_0_#000]"
                >
                  Source ↗
                </a>
              )}
            </div>
          </div>

          <BrowserMockup
            src={imageSrc}
            urlLabel={project.liveUrlLabel || project.slug}
            alt={project.title}
          />
        </div>
      </article>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-black bg-white p-6 shadow-[4px_4px_0_0_#000] sm:p-8">
          <h2 className="text-xl font-extrabold text-zinc-950">About this project</h2>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-zinc-600">
            {project.longDescription}
          </p>

          {project.features?.length > 0 && (
            <div className="mt-8">
              <h3 className="text-[11px] font-bold tracking-[0.18em] text-zinc-500">
                KEY FEATURES
              </h3>
              <ul className="mt-3 space-y-2">
                {project.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex gap-2 text-[15px] leading-relaxed text-zinc-700"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-black bg-white p-6 shadow-[4px_4px_0_0_#000] sm:p-8">
          <h2 className="text-[11px] font-bold tracking-[0.18em] text-zinc-500">
            TECHNOLOGIES & TOOLCHAIN
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-[#ffe8ec] px-3 py-1.5 text-xs font-medium text-[#8f3d4c]"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-8 space-y-3 border-t border-black/10 pt-6 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-zinc-500">Category</span>
              <span className="font-semibold text-zinc-900">{project.category}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-zinc-500">Reference</span>
              <span className="font-semibold text-zinc-900">{project.actNumber}</span>
            </div>
            {project.liveUrlLabel && (
              <div className="flex justify-between gap-3">
                <span className="text-zinc-500">Live host</span>
                <span className="font-semibold text-zinc-900">{project.liveUrlLabel}</span>
              </div>
            )}
          </div>
        </section>
      </div>

      {(project.galleryImages?.length ?? 0) > 0 && (
        <div className="mt-8">
          <ProjectGallery
            images={project.galleryImages || []}
            title={project.title}
          />
        </div>
      )}
    </div>
  );
}
