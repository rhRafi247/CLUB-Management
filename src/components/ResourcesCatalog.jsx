"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Plus,
  Search,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const FORMAT_STYLES = {
  PDF: "bg-rose-100/80 text-rose-900",
  Guide: "bg-blue-100/80 text-blue-900",
  "GitHub Repo": "bg-slate-900 text-white",
  Slides: "bg-amber-100/80 text-amber-900",
};

// All resource card details stored in one array — replace with API data later
const RESOURCES_DATA = [
  {
    id: "bteb-cst-question-bank",
    category: "BTEB Questions",
    semester: "3rd–6th Sem",
    format: "PDF",
    sizeOrLength: "8.4 MB • 94 pages",
    title: "BTEB CST Past Question Bank & Solved Papers",
    description:
      "Compiled board exam papers (2019–2025) with handwritten & typed solutions for core CST subjects.",
    author: "CPI Academic Wing",
    updatedAt: "Jan 2026",
    tags: ["Board Prep", "Data Structures", "DBMS", "Networking"],
    details: [
      "Covers 3rd, 4th, 5th, and 6th semester CST board questions",
      "Includes marked high-frequency short & broad questions",
      "Formatted cleanly for mobile reading & printing",
    ],
    resourceUrl: "/resources#bteb-cst-question-bank",
  },
  {
    id: "dsa-cpp-python-lab-manual",
    category: "Lab Manuals",
    semester: "3rd–4th Sem",
    format: "GitHub Repo",
    sizeOrLength: "42 Solved Labs",
    title: "Data Structures & Algorithms Lab Manual",
    description:
      "Step-by-step lab implementations for arrays, linked lists, stacks, queues, trees, and sorting in C++ and Python.",
    author: "Farhan Sadik",
    updatedAt: "Jan 2026",
    tags: ["C++", "Python", "Algorithms", "Lab Code"],
    details: [
      "Clean commented source code for every BTEB lab experiment",
      "Time & space complexity notes for viva preparation",
      "Includes sample test cases and dry-run diagrams",
    ],
    resourceUrl: "https://github.com",
  },
  {
    id: "fullstack-nextjs-roadmap-2026",
    category: "Roadmaps",
    semester: "All Batches",
    format: "Guide",
    sizeOrLength: "15 min read",
    title: "Polytechnic Full-Stack Web Roadmap (2026)",
    description:
      "Structured zero-to-internship learning path covering HTML/CSS, JavaScript, React, Next.js, SQL, and deployment.",
    author: "Tanvir Ahmed",
    updatedAt: "Feb 2026",
    tags: ["HTML/CSS", "React", "Next.js", "PostgreSQL"],
    details: [
      "Week-by-week project milestones tailored to semester schedules",
      "Curated free documentation, videos & practice exercises",
      "Portfolio & GitHub README checklist for internship readiness",
    ],
    resourceUrl: "/course",
  },
  {
    id: "esp32-arduino-pinout-wiring-pack",
    category: "Cheat Sheets",
    semester: "5th–6th Sem",
    format: "PDF",
    sizeOrLength: "3.1 MB • 16 pages",
    title: "ESP32, Arduino & Sensor Wiring Cheat Sheet",
    description:
      "Quick-reference GPIO pinouts, I2C/SPI wiring diagrams, and starter C++ sketches for robotics & IoT lab builds.",
    author: "Mahmudul Hasan",
    updatedAt: "Jan 2026",
    tags: ["ESP32", "Arduino", "MQTT", "Hardware"],
    details: [
      "Safe voltage & PWM pin reference for ESP32 DevKit v1",
      "Ready-to-flash code snippets for DHT22, HC-SR04 & OLED",
      "Common troubleshooting guide for serial upload errors",
    ],
    resourceUrl: "/resources#esp32-arduino-pinout-wiring-pack",
  },
  {
    id: "sql-postgres-cheat-sheet",
    category: "Cheat Sheets",
    semester: "4th–6th Sem",
    format: "PDF",
    sizeOrLength: "2.2 MB • 12 pages",
    title: "Database Design & SQL Query Quick Reference",
    description:
      "Essential ERD normalization rules, joins, subqueries, indexing basics, and PostgreSQL commands on one compact pack.",
    author: "Sadia Afrin",
    updatedAt: "Dec 2025",
    tags: ["SQL", "PostgreSQL", "ERD", "DBMS"],
    details: [
      "1NF, 2NF, and 3NF normalization examples for viva & exams",
      "Visual guide to INNER, LEFT, RIGHT, and FULL JOINs",
      "Practical schema patterns for student CRUD projects",
    ],
    resourceUrl: "/resources#sql-postgres-cheat-sheet",
  },
  {
    id: "git-linux-command-slides",
    category: "Slides",
    semester: "All Batches",
    format: "Slides",
    sizeOrLength: "38 Slides",
    title: "Git Branching & Ubuntu CLI Workshop Deck",
    description:
      "Official slides and command cheat sheet from CPI ICT Hub's Git, GitHub & Linux Essentials bootcamp.",
    author: "Rafiqul Islam",
    updatedAt: "Jan 2026",
    tags: ["Git", "GitHub", "Linux", "CLI"],
    details: [
      "Covers commit, branch, merge, rebase & pull request etiquette",
      "25 essential Ubuntu terminal commands for server setup",
      "Includes classroom exercises for team collaboration",
    ],
    resourceUrl: "/event",
  },
];

const INITIAL_CONTRIBUTE_FORM = {
  title: "",
  author: "",
  category: "Lab Manuals",
  semester: "All Batches",
  format: "PDF",
  resourceUrl: "",
  description: "",
};

export default function ResourcesCatalog({ resources = RESOURCES_DATA }) {
  const [resourceList, setResourceList] = useState(resources);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSemester, setSelectedSemester] = useState("all");
  const [savedIds, setSavedIds] = useState([]);
  const [previewId, setPreviewId] = useState(null);

  const [isContributeOpen, setIsContributeOpen] = useState(false);
  const [contributeForm, setContributeForm] = useState(INITIAL_CONTRIBUTE_FORM);
  const [contributeSuccess, setContributeSuccess] = useState(false);

  const previewResource =
    resourceList.find((item) => item.id === previewId) ?? null;

  useEffect(() => {
    if (!previewId && !isContributeOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setPreviewId(null);
        setIsContributeOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewId, isContributeOpen]);

  const categories = [
    "All",
    ...Array.from(new Set(resourceList.map((item) => item.category))),
  ];

  const semesters = Array.from(
    new Set(resourceList.map((item) => item.semester))
  );

  const filteredResources = resourceList.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSemester =
      selectedSemester === "all" || item.semester === selectedSemester;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.author.toLowerCase().includes(query) ||
      item.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
      item.details?.some((detail) => detail.toLowerCase().includes(query));

    return matchesCategory && matchesSemester && matchesSearch;
  });

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleContributeSubmit = (event) => {
    event.preventDefault();
    if (!contributeForm.title.trim() || !contributeForm.author.trim()) return;

    const newResource = {
      id: `resource-${Date.now()}`,
      category: contributeForm.category,
      semester: contributeForm.semester,
      format: contributeForm.format,
      sizeOrLength: "Community Upload",
      title: contributeForm.title.trim(),
      description:
        contributeForm.description.trim() ||
        "Student-contributed learning material for CPI ICT Hub.",
      author: contributeForm.author.trim(),
      updatedAt: "Just now",
      tags: [contributeForm.category, contributeForm.format],
      details: [
        "Submitted by CPI Polytechnic contributor",
        "Available for peer review & semester study",
      ],
      resourceUrl: contributeForm.resourceUrl.trim() || "/resources",
    };

    setResourceList((prev) => [newResource, ...prev]);
    setContributeForm(INITIAL_CONTRIBUTE_FORM);
    setContributeSuccess(true);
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
                <span>CPI ICT Hub • Learning Archive</span>
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Study Notes, Manuals &amp; Roadmaps
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Curated BTEB question banks, lab solutions, hardware pinout
                guides, and developer roadmaps maintained by CPI seniors and
                mentors.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setContributeSuccess(false);
                setIsContributeOpen(true);
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Share a Resource</span>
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
                  placeholder="Search notes, BTEB papers, roadmaps, or topics..."
                  aria-label="Search resources"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div className="w-full md:w-52">
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(e.target.value)}
                  aria-label="Filter by semester"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="all">All Semesters</option>
                  {semesters.map((semester) => (
                    <option key={semester} value={semester}>
                      {semester}
                    </option>
                  ))}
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
                {filteredResources.length}
              </span>{" "}
              {filteredResources.length === 1 ? "resource" : "resources"}
            </p>
            {savedIds.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <Bookmark className="size-3.5 fill-current" aria-hidden="true" />
                <span>{savedIds.length} saved</span>
              </span>
            )}
          </div>

          {filteredResources.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
              <p className="text-base font-semibold text-slate-900">
                No resources match your filters
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                Try clearing your search term or switching category and semester
                filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setSelectedSemester("all");
                }}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map((item) => {
                const isSaved = savedIds.includes(item.id);
                const formatClass =
                  FORMAT_STYLES[item.format] ?? "bg-slate-100 text-slate-700";
                const isExternal =
                  typeof item.resourceUrl === "string" &&
                  (item.resourceUrl.startsWith("http://") ||
                    item.resourceUrl.startsWith("https://"));

                return (
                  <article
                    key={item.id}
                    id={item.id}
                    className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {item.category}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            formatClass
                          )}
                        >
                          {item.format}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSave(item.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${item.title} from saved`
                            : `Save ${item.title}`
                        }
                        className={cn(
                          "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                          isSaved
                            ? "border-blue-200 bg-blue-50 text-blue-600"
                            : "border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                        )}
                      >
                        <Bookmark
                          className={cn("size-4", isSaved && "fill-current")}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <h2 className="mt-4 text-lg leading-snug font-bold text-slate-900">
                      {item.title}
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    {item.details?.length > 0 && (
                      <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-slate-600">
                        {item.details.map((detail) => (
                          <li key={detail} className="flex items-start gap-2">
                            <CheckCircle2
                              className="mt-0.5 size-3.5 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.tags?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-indigo-50/80 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <User
                            className="size-3.5 text-blue-600"
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.author}</span>
                        </span>
                        <span>
                          {item.semester} • {item.sizeOrLength}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPreviewId(item.id)}
                          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          <FileText className="size-3.5" aria-hidden="true" />
                          <span>Details</span>
                        </button>

                        {isExternal ? (
                          <Link
                            href={item.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                          >
                            {item.format === "GitHub Repo" ? (
                              <FolderGit2
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <ExternalLink
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>Open Link</span>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPreviewId(item.id)}
                            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                          >
                            {item.format === "PDF" ? (
                              <Download
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <BookOpen
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>Access Pack</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {previewResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) setPreviewId(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resource-preview-title"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setPreviewId(null)}
              aria-label="Close resource preview"
              className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 pr-8">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                {previewResource.category}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  FORMAT_STYLES[previewResource.format] ??
                    "bg-slate-100 text-slate-700"
                )}
              >
                {previewResource.format}
              </span>
            </div>

            <h2
              id="resource-preview-title"
              className="mt-2 text-xl font-bold text-slate-900"
            >
              {previewResource.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Curated by {previewResource.author} • {previewResource.semester} •
              Updated {previewResource.updatedAt}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {previewResource.description}
            </p>

            {previewResource.details?.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  What&apos;s Included
                </p>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
                  {previewResource.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2">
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

            <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setPreviewId(null)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              {previewResource.resourceUrl?.startsWith("http") ? (
                <Link
                  href={previewResource.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <span>Open External Resource</span>
                  <ExternalLink className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!savedIds.includes(previewResource.id)) {
                      toggleSave(previewResource.id);
                    }
                    setPreviewId(null);
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Bookmark className="size-4" aria-hidden="true" />
                  <span>Save to Study List</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {isContributeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget)
              setIsContributeOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contribute-resource-title"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setIsContributeOpen(false)}
              aria-label="Close resource form"
              className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            {contributeSuccess ? (
              <div>
                <div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </div>
                <h2
                  id="contribute-resource-title"
                  className="mt-3 text-xl font-bold text-slate-900"
                >
                  Resource Shared!
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Your learning resource has been added to the list below. Wire
                  this form to your API endpoint to store uploads permanently.
                </p>
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsContributeOpen(false)}
                    className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2
                  id="contribute-resource-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Share a Learning Resource
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Contribute semester notes, BTEB solved papers, or helpful
                  repositories.
                </p>

                <form
                  onSubmit={handleContributeSubmit}
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="res-title"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Resource Title *
                    </label>
                    <input
                      id="res-title"
                      required
                      value={contributeForm.title}
                      onChange={(e) =>
                        setContributeForm((p) => ({
                          ...p,
                          title: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5th Semester Java OOP Lab Notes"
                      className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="res-author"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Contributor Name *
                      </label>
                      <input
                        id="res-author"
                        required
                        value={contributeForm.author}
                        onChange={(e) =>
                          setContributeForm((p) => ({
                            ...p,
                            author: e.target.value,
                          }))
                        }
                        placeholder="e.g. Md. Rakib (CST 6th)"
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="res-category"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Category
                      </label>
                      <select
                        id="res-category"
                        value={contributeForm.category}
                        onChange={(e) =>
                          setContributeForm((p) => ({
                            ...p,
                            category: e.target.value,
                          }))
                        }
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      >
                        <option value="Lab Manuals">Lab Manuals</option>
                        <option value="BTEB Questions">BTEB Questions</option>
                        <option value="Roadmaps">Roadmaps</option>
                        <option value="Cheat Sheets">Cheat Sheets</option>
                        <option value="Slides">Slides</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="res-semester"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Target Semester
                      </label>
                      <input
                        id="res-semester"
                        value={contributeForm.semester}
                        onChange={(e) =>
                          setContributeForm((p) => ({
                            ...p,
                            semester: e.target.value,
                          }))
                        }
                        placeholder="e.g. 5th–6th Sem"
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="res-format"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Format
                      </label>
                      <select
                        id="res-format"
                        value={contributeForm.format}
                        onChange={(e) =>
                          setContributeForm((p) => ({
                            ...p,
                            format: e.target.value,
                          }))
                        }
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      >
                        <option value="PDF">PDF</option>
                        <option value="GitHub Repo">GitHub Repo</option>
                        <option value="Guide">Guide</option>
                        <option value="Slides">Slides</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="res-url"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Resource / Drive / GitHub Link
                    </label>
                    <input
                      id="res-url"
                      type="url"
                      value={contributeForm.resourceUrl}
                      onChange={(e) =>
                        setContributeForm((p) => ({
                          ...p,
                          resourceUrl: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="res-desc"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Short Description
                    </label>
                    <textarea
                      id="res-desc"
                      rows={3}
                      value={contributeForm.description}
                      onChange={(e) =>
                        setContributeForm((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Briefly describe what students will find inside..."
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setIsContributeOpen(false)}
                      className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Share Resource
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
