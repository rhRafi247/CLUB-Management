import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Code2, ExternalLink } from "lucide-react";

const DEFAULT_PROJECTS = [
  {
    id: "smart-attendance-lab-tracker",
    title: "Smart Attendance & Lab Tracker",
    description:
      "RFID-enabled student attendance system with real-time department analytics.",
    imageSrc: "/images/projects/project-attendance.jpg",
    imageAlt: "Laptop showing Smart Attendance and Lab Tracker analytics UI",
    tags: ["React", "Node.js", "ESP8266"],
    githubUrl: "https://github.com",
    demoUrl: "/projects?view=smart-attendance-lab-tracker",
  },
  {
    id: "campus-rover-air-monitor",
    title: "Campus Rover & Air Monitor",
    description:
      "Autonomous rover measuring campus air quality and transmitting telemetry via MQTT.",
    imageSrc: "/images/projects/project-rover.jpg",
    imageAlt: "Autonomous campus robotics rover prototype on lab workbench",
    tags: ["Python", "ESP32", "MQTT"],
    githubUrl: "https://github.com",
    demoUrl: "/projects?view=campus-rover-air-monitor",
  },
  {
    id: "cpi-noteshare-past-papers",
    title: "CPI NoteShare & Past Papers",
    description:
      "Peer-reviewed repository for semester notes, lab manuals, and BTEB question banks.",
    imageSrc: "/images/projects/project-noteshare.jpg",
    imageAlt: "Tablet displaying CPI NoteShare and Past Papers portal",
    tags: ["Next.js", "PostgreSQL", "Tailwind"],
    githubUrl: "https://github.com",
    demoUrl: "/projects?view=cpi-noteshare-past-papers",
  },
];

export default function ProjectShowcase({ projects = DEFAULT_PROJECTS }) {
  return (
    <section
      aria-labelledby="project-showcase-heading"
      className="bg-white py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-blue-600 uppercase">
              03 / Innovation
            </p>
            <h2
              id="project-showcase-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
            >
              Student Project Showcase
            </h2>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700"
          >
            <span>Explore All Projects</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200/80 bg-slate-50/50 px-6 py-10 text-center text-sm text-slate-500">
            No projects showcased yet. Check back soon!
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const projectId = String(project?._id ?? project?.id ?? "");
              const isUnoptimizedImage =
                typeof project.imageSrc === "string" &&
                (project.imageSrc.startsWith("http://") ||
                  project.imageSrc.startsWith("https://") ||
                  project.imageSrc.startsWith("data:") ||
                  project.imageSrc.endsWith(".svg"));
              const demoHref =
                project.demoUrl ||
                (projectId
                  ? `/projects?view=${encodeURIComponent(projectId)}`
                  : "/projects");
              const isExternalDemo =
                typeof demoHref === "string" &&
                (demoHref.startsWith("http://") ||
                  demoHref.startsWith("https://"));

              return (
                <article
                  key={projectId || project.title || `showcase-${index}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md"
                >
                  {project.imageSrc ? (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <Image
                        src={project.imageSrc}
                        alt={project.imageAlt ?? project.title ?? "Project"}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized={isUnoptimizedImage}
                        className="object-cover"
                      />
                    </div>
                  ) : null}

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg leading-snug font-bold text-slate-900">
                      {project.title}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {project.description}
                    </p>

                    {project.tags?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.tags.map((tag, tagIndex) => (
                          <span
                            key={`${tag}-${tagIndex}`}
                            className="rounded-md bg-indigo-50/90 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex items-center gap-5 border-t border-slate-100 pt-4 text-xs font-semibold">
                      <Link
                        href={project.githubUrl || "https://github.com"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-blue-600 transition-colors hover:text-blue-700"
                      >
                        <Code2 className="size-3.5" aria-hidden="true" />
                        <span>GitHub</span>
                      </Link>

                      <Link
                        href={demoHref}
                        target={isExternalDemo ? "_blank" : undefined}
                        rel={isExternalDemo ? "noopener noreferrer" : undefined}
                        className="inline-flex items-center gap-1.5 text-slate-700 transition-colors hover:text-slate-900"
                      >
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        <span>Live Demo</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
