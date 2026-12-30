"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Layers,
  Plus,
  Search,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  Production: "bg-emerald-100/80 text-emerald-900",
  Prototype: "bg-amber-100/80 text-amber-900",
  "Open Source": "bg-blue-100/80 text-blue-900",
};

// All project card details stored in one array — replace with API data later
const PROJECTS_DATA = [
  {
    id: "smart-attendance-lab-tracker",
    category: "Web & IoT",
    status: "Production",
    title: "Smart Attendance & Lab Tracker",
    description:
      "RFID-enabled student attendance system with real-time department analytics and automated lab log exports.",
    imageSrc: "/images/projects/project-attendance.jpg",
    imageAlt: "Laptop showing Smart Attendance and Lab Tracker analytics UI",
    tags: ["React", "Node.js", "ESP8266"],
    author: "Team Pulse (CST 7th)",
    semester: "7th Semester",
    githubUrl: "https://github.com",
    demoUrl: "https://github.com",
    details: [
      "Instant RFID card check-in synced to lab attendance dashboard",
      "Role-based views for instructors and lab assistants",
      "CSV/PDF monthly attendance export for department records",
    ],
  },
  {
    id: "campus-rover-air-monitor",
    category: "IoT & Robotics",
    status: "Prototype",
    title: "Campus Rover & Air Monitor",
    description:
      "Autonomous 4WD rover measuring campus air quality, temperature, and humidity while streaming telemetry via MQTT.",
    imageSrc: "/images/projects/project-rover.jpg",
    imageAlt: "Autonomous campus robotics rover prototype on lab workbench",
    tags: ["Python", "ESP32", "MQTT"],
    author: "Robotics Squad",
    semester: "6th Semester",
    githubUrl: "https://github.com",
    demoUrl: "https://github.com",
    details: [
      "HC-SR04 ultrasonic obstacle avoidance & path routing",
      "MQ-135 & DHT22 sensor telemetry logged every 5 seconds",
      "Live web gauge dashboard for CPI Innovation Expo",
    ],
  },
  {
    id: "cpi-noteshare-past-papers",
    category: "Web & Full-Stack",
    status: "Open Source",
    title: "CPI NoteShare & Past Papers",
    description:
      "Peer-reviewed digital repository for semester notes, lab manuals, and BTEB question banks across CST cohorts.",
    imageSrc: "/images/projects/project-noteshare.jpg",
    imageAlt: "Tablet displaying CPI NoteShare and Past Papers portal",
    tags: ["Next.js", "PostgreSQL", "Tailwind"],
    author: "Tanvir & Sadia",
    semester: "6th Semester",
    githubUrl: "https://github.com",
    demoUrl: "https://github.com",
    details: [
      "Semester & subject-wise search across 120+ uploaded PDFs",
      "Upvote & mentor-verification badges for accurate notes",
      "Mobile-friendly reader for quick pre-exam revision",
    ],
  },
  {
    id: "bteb-mock-exam-portal",
    category: "Web & Full-Stack",
    status: "Production",
    title: "BTEB MCQ & Quiz Practice Portal",
    description:
      "Timed online quiz engine helping polytechnic students practice core CST subjects with instant explanations.",
    imageSrc: "/images/projects/project-exam-portal.svg",
    imageAlt: "BTEB MCQ and Quiz Practice Portal interface illustration",
    tags: ["Next.js", "MongoDB", "Tailwind"],
    author: "Nusrat Jahan",
    semester: "7th Semester",
    githubUrl: "https://github.com",
    demoUrl: "https://github.com",
    details: [
      "Subject-filtered timed mock tests with auto-grading",
      "Wrong-answer review mode with reference explanations",
      "Weekly leaderboard for active CPI ICT Hub members",
    ],
  },
  {
    id: "polytechnic-hostel-mess-manager",
    category: "Utility & SaaS",
    status: "Open Source",
    title: "Campus Hostel & Meal Manager",
    description:
      "Transparent monthly meal tracking, grocery ledger, and automated per-student bill calculator for student hostels.",
    imageSrc: "/images/projects/project-hostel-mess.svg",
    imageAlt: "Campus Hostel and Meal Manager analytics illustration",
    tags: ["React", "Express", "PostgreSQL"],
    author: "Farhan Sadik",
    semester: "5th Semester",
    githubUrl: "https://github.com",
    demoUrl: "https://github.com",
    details: [
      "Daily meal toggle & guest meal tracking per resident",
      "Automatic end-of-month meal rate & balance calculation",
      "Exportable expense summary for hostel managers",
    ],
  },
  {
    id: "cpi-shuttle-bus-tracker",
    category: "Web & IoT",
    status: "Prototype",
    title: "CPI Shuttle & Route Tracker",
    description:
      "Lightweight live bus ETA tracker using GPS coordinates to notify commuting students before campus pickup stops.",
    imageSrc: "/images/projects/project-bus-tracker.svg",
    imageAlt: "CPI Shuttle and Route Tracker map illustration",
    tags: ["React", "GPS Neo-6M", "WebSockets"],
    author: "Mahmudul Hasan",
    semester: "6th Semester",
    githubUrl: "https://github.com",
    demoUrl: "https://github.com",
    details: [
      "Real-time stop-by-stop ETA updates over WebSockets",
      "Low-bandwidth mobile view built for 3G/4G commutes",
      "Morning & afternoon shift schedule alerts",
    ],
  },
];

const INITIAL_SUBMIT_FORM = {
  title: "",
  author: "",
  category: "Web & Full-Stack",
  tags: "",
  githubUrl: "",
  demoUrl: "",
  description: "",
};

export default function ProjectsCatalog({ projects = PROJECTS_DATA }) {
  const searchParams = useSearchParams();
  const viewParam = searchParams.get("view");

  const [projectList, setProjectList] = useState(projects);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const [activeProjectId, setActiveProjectId] = useState(() => {
    if (!viewParam) return null;
    return projects.some((item) => (item.id || item._id) === viewParam)
      ? viewParam
      : null;
  });

  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [submitForm, setSubmitForm] = useState(INITIAL_SUBMIT_FORM);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const activeProject =
    projectList.find((item) => (item.id || item._id) === activeProjectId) ??
    null;

  useEffect(() => {
    if (!activeProjectId && !isSubmitOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveProjectId(null);
        setIsSubmitOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProjectId, isSubmitOpen]);

  const categories = [
    "All",
    ...Array.from(
      new Set(projectList.map((item) => item.category).filter(Boolean))
    ),
  ];

  const filteredProjects = projectList.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesStatus =
      selectedStatus === "all" || item.status === selectedStatus;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.title?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.author?.toLowerCase().includes(query) ||
      item.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
      item.details?.some((detail) => detail.toLowerCase().includes(query));

    return matchesCategory && matchesStatus && matchesSearch;
  });

  const handleSubmitProject = (event) => {
    event.preventDefault();
    if (!submitForm.title.trim() || !submitForm.author.trim()) return;

    const parsedTags = submitForm.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const newProject = {
      id: `student-project-${Date.now()}`,
      category: submitForm.category,
      status: "Prototype",
      title: submitForm.title.trim(),
      description:
        submitForm.description.trim() ||
        "Student-built project submitted to CPI ICT Hub showcase.",
      imageSrc: "/images/projects/project-exam-portal.svg",
      imageAlt: submitForm.title.trim(),
      tags: parsedTags.length > 0 ? parsedTags : ["Student Build"],
      author: submitForm.author.trim(),
      semester: "CPI Student",
      githubUrl: submitForm.githubUrl.trim() || "https://github.com",
      demoUrl: submitForm.demoUrl.trim() || "https://github.com",
      details: [
        "Submitted via CPI ICT Hub student showcase portal",
        "Open for peer feedback and mentor code review",
      ],
    };

    setProjectList((prev) => [newProject, ...prev]);
    setSubmitForm(INITIAL_SUBMIT_FORM);
    setSubmitSuccess(true);
  };

  return (
    <div className="bg-slate-50/50">
      <section className="border-b border-slate-200/80 bg-gradient-to-br from-slate-50/80 via-white to-blue-50/60 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-blue-800 uppercase">
                <Sparkles
                  className="size-3.5 text-blue-600"
                  aria-hidden="true"
                />
                <span>CPI ICT Hub • Student Innovation</span>
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Student Project Showcase
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Explore software apps, IoT prototypes, and open-source campus
                utilities built by CPI Polytechnic students.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSubmitSuccess(false);
                setIsSubmitOpen(true);
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Submit Your Project</span>
            </button>
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, tech stack, or creators..."
                  aria-label="Search projects"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div className="w-full md:w-52">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  aria-label="Filter by project status"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="Production">Production</option>
                  <option value="Open Source">Open Source</option>
                  <option value="Prototype">Prototype</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      isActive
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between text-sm text-slate-600">
            <p>
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {filteredProjects.length}
              </span>{" "}
              {filteredProjects.length === 1 ? "project" : "projects"}
            </p>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
              <p className="text-base font-semibold text-slate-900">
                No projects match your filters
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                Try clearing your search term or switching category and status
                filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setSelectedStatus("all");
                }}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, index) => {
                const projectId = String(
                  project.id || project._id || `project-${index}`
                );
                const statusClass =
                  STATUS_STYLES[project.status] ??
                  "bg-slate-100 text-slate-700";
                const isUnoptimizedImage =
                  typeof project.imageSrc === "string" &&
                  (project.imageSrc.startsWith("http://") ||
                    project.imageSrc.startsWith("https://") ||
                    project.imageSrc.startsWith("data:") ||
                    project.imageSrc.endsWith(".svg"));

                return (
                  <article
                    key={projectId}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md"
                  >
                    {project.imageSrc && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={project.imageSrc}
                          alt={project.imageAlt ?? project.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          unoptimized={isUnoptimizedImage}
                          className="object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {project.category}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            statusClass
                          )}
                        >
                          {project.status}
                        </span>
                      </div>

                      <h2 className="mt-4 text-lg leading-snug font-bold text-slate-900">
                        {project.title}
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {project.description}
                      </p>

                      {project.details?.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-slate-600">
                          {project.details.map((detail, detailIndex) => (
                            <li
                              key={`${detail}-${detailIndex}`}
                              className="flex items-start gap-2"
                            >
                              <CheckCircle2
                                className="mt-0.5 size-3.5 shrink-0 text-blue-600"
                                aria-hidden="true"
                              />
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {project.tags?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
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

                      <div className="mt-auto pt-5">
                        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <User
                              className="size-3.5 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {project.author || "CPI Student"}
                            </span>
                          </span>
                          {project.semester && (
                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              <Layers
                                className="size-3.5 text-slate-400"
                                aria-hidden="true"
                              />
                              <span>{project.semester}</span>
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs font-semibold">
                          <div className="flex items-center gap-4">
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
                              href={project.demoUrl || "https://github.com"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-slate-700 transition-colors hover:text-slate-900"
                            >
                              <ExternalLink
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              <span>Live Demo</span>
                            </Link>
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveProjectId(projectId)}
                            className="rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveProjectId(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-detail-title"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setActiveProjectId(null)}
              aria-label="Close project details"
              className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 pr-8">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                {activeProject.category}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  STATUS_STYLES[activeProject.status] ??
                    "bg-slate-100 text-slate-700"
                )}
              >
                {activeProject.status}
              </span>
            </div>

            <h2
              id="project-detail-title"
              className="mt-2 text-xl font-bold text-slate-900"
            >
              {activeProject.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Built by {activeProject.author} • {activeProject.semester}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {activeProject.description}
            </p>

            {activeProject.details?.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Key Highlights
                </p>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
                  {activeProject.details.map((detail, detailIndex) => (
                    <li
                      key={`${detail}-${detailIndex}`}
                      className="flex items-start gap-2"
                    >
                      <CheckCircle2
                        className="mt-0.5 size-3.5 shrink-0 text-blue-600"
                        aria-hidden="true"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Link
                href={activeProject.githubUrl ?? "https://github.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Code2 className="size-4" aria-hidden="true" />
                <span>View Source</span>
              </Link>
              <Link
                href={activeProject.demoUrl ?? "https://github.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <span>Open Live Demo</span>
                <ExternalLink className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {isSubmitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsSubmitOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-project-title"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setIsSubmitOpen(false)}
              aria-label="Close project submission modal"
              className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            {submitSuccess ? (
              <div>
                <div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </div>
                <h2
                  id="submit-project-title"
                  className="mt-3 text-xl font-bold text-slate-900"
                >
                  Project Added to Showcase!
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Your project has been added to the showcase grid below.
                  Connect your backend API later to persist submissions.
                </p>
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsSubmitOpen(false)}
                    className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2
                  id="submit-project-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Submit a Student Project
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Share what you or your team built with the CPI ICT Hub
                  community.
                </p>

                <form onSubmit={handleSubmitProject} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="proj-title"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Project Title *
                    </label>
                    <input
                      id="proj-title"
                      required
                      value={submitForm.title}
                      onChange={(e) =>
                        setSubmitForm((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="e.g. Smart Library Seat Finder"
                      className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="proj-author"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Student / Team Name *
                      </label>
                      <input
                        id="proj-author"
                        required
                        value={submitForm.author}
                        onChange={(e) =>
                          setSubmitForm((p) => ({
                            ...p,
                            author: e.target.value,
                          }))
                        }
                        placeholder="e.g. Team Alpha (CST)"
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="proj-category"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Category
                      </label>
                      <select
                        id="proj-category"
                        value={submitForm.category}
                        onChange={(e) =>
                          setSubmitForm((p) => ({
                            ...p,
                            category: e.target.value,
                          }))
                        }
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      >
                        <option value="Web & Full-Stack">
                          Web &amp; Full-Stack
                        </option>
                        <option value="Web & IoT">Web &amp; IoT</option>
                        <option value="IoT & Robotics">
                          IoT &amp; Robotics
                        </option>
                        <option value="Utility & SaaS">Utility &amp; SaaS</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="proj-tags"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Tech Stack (comma separated)
                    </label>
                    <input
                      id="proj-tags"
                      value={submitForm.tags}
                      onChange={(e) =>
                        setSubmitForm((p) => ({ ...p, tags: e.target.value }))
                      }
                      placeholder="e.g. Next.js, Tailwind, ESP32"
                      className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="proj-github"
                        className="block text-sm font-medium text-slate-700"
                      >
                        GitHub URL
                      </label>
                      <input
                        id="proj-github"
                        type="url"
                        value={submitForm.githubUrl}
                        onChange={(e) =>
                          setSubmitForm((p) => ({
                            ...p,
                            githubUrl: e.target.value,
                          }))
                        }
                        placeholder="https://github.com/..."
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="proj-demo"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Live Demo URL
                      </label>
                      <input
                        id="proj-demo"
                        type="url"
                        value={submitForm.demoUrl}
                        onChange={(e) =>
                          setSubmitForm((p) => ({
                            ...p,
                            demoUrl: e.target.value,
                          }))
                        }
                        placeholder="https://..."
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="proj-desc"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Short Description
                    </label>
                    <textarea
                      id="proj-desc"
                      rows={3}
                      value={submitForm.description}
                      onChange={(e) =>
                        setSubmitForm((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      placeholder="What problem does your project solve?"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setIsSubmitOpen(false)}
                      className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Publish Project
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
