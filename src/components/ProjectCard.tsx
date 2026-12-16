import Link from "next/link";
import { BrowserMockup } from "@/components/BrowserMockup";
import { getProjectImageSrc, type IProject } from "@/lib/types";

type ProjectCardProps = {
  project: IProject;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const imageSrc = getProjectImageSrc(project);

  return (
    <article className="overflow-hidden rounded-2xl border border-black bg-white shadow-[6px_6px_0_0_#000]">
      <div className="grid gap-8 p-6 lg:grid-cols-[1.05fr_0.95fr] lg:p-8">
        <div className="flex flex-col">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-black px-3 py-1 text-xs font-bold tracking-wide text-white">
              {project.actNumber}
            </span>
            <span className="rounded-full bg-[#ffe4ea] px-3 py-1 text-xs font-semibold text-[#9a3b4a]">
              {project.category}
            </span>
          </div>

          <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-zinc-950 sm:text-3xl">
            {project.title}
          </h2>

          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-zinc-600">
            {project.shortDescription}
          </p>

          <div className="mt-6">
            <p className="mb-3 text-[11px] font-bold tracking-[0.18em] text-zinc-500">
              TECHNOLOGIES & TOOLCHAIN
            </p>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-[#ffe8ec] px-3 py-1 text-xs font-medium text-[#8f3d4c]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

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
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center justify-center rounded-xl border-2 border-black bg-[#ffe4ea] px-5 py-2.5 text-sm font-bold text-[#9a3b4a] shadow-[4px_4px_0_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_0_#000]"
            >
              More Info →
            </Link>
          </div>
        </div>

        <div className="lg:pt-1">
          <Link href={`/projects/${project.slug}`} className="block">
            <BrowserMockup
              src={imageSrc}
              urlLabel={project.liveUrlLabel || project.slug}
              alt={project.title}
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
