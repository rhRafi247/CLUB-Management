import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import {
  ArrowUpRight,
  Clock,
  Code2,
  Cpu,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import { db } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata = {
  title: "About | CPI ICT Hub",
  description:
    "Discover the story, milestones, programs, and Moderator committee behind CPI ICT Hub at CPI Polytechnic.",
};

const STORY_MILESTONES = [
  {
    year: "2022",
    title: "Started as a CST Study Circle",
    description:
      "A small group of Computer Science & Technology students began meeting after classes to practice C++, web fundamentals, and Git together.",
  },
  {
    year: "2023",
    title: "First Intra-Polytechnic Hackathon",
    description:
      "Hosted 120+ student developers across departments for a 12-hour sprint, launching our annual campus hackathon tradition.",
  },
  {
    year: "2024",
    title: "CPI Robotics & IoT Lab Opened",
    description:
      "Expanded into embedded systems with ESP32 kits, sensor benches, and hands-on hardware workshops alongside software cohorts.",
  },
  {
    year: "2025 – 2026",
    title: "Unified Student Learning Hub & Committee",
    description:
      "Grew into CPI Polytechnic's central tech community led by student moderators with structured skill tracks, ICPC prep, and open digital tools.",
  },
];

const CORE_VALUES = [
  {
    number: "01",
    title: "Learn by Shipping",
    description:
      "Every cohort ends with a tangible deployment, hardware demo, or open-source repository—never just slides.",
  },
  {
    number: "02",
    title: "Peer-First Collaboration",
    description:
      "Club moderators and senior semester leads actively review code, unblock bugs, and guide incoming batches.",
  },
  {
    number: "03",
    title: "Open Across Departments",
    description:
      "Anchored in CST, yet welcoming curious builders from Electrical, Electronics, Civil, and Mechanical technologies.",
  },
];

const ACCENT_PALETTE = [
  "bg-blue-600 text-white",
  "bg-cyan-600 text-white",
  "bg-indigo-600 text-white",
  "bg-sky-600 text-white",
  "bg-emerald-600 text-white",
  "bg-slate-900 text-white",
];

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "M";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

async function AboutStatsBar() {
  await io();

  let stats = [
    { label: "Active Club Members", value: "0" },
    { label: "Courses & Skill Tracks", value: "0" },
    { label: "Student Projects", value: "0" },
    { label: "Committee Moderators", value: "0" },
  ];

  try {
    const [memberCount, courseCount, projectCount, moderatorCount] =
      await Promise.all([
        db.collection("user").countDocuments(),
        db.collection("courses").countDocuments(),
        db.collection("projects").countDocuments(),
        db
          .collection("user")
          .countDocuments({ role: { $in: ["moderator", "mentor"] } }),
      ]);

    stats = [
      { label: "Active Club Members", value: `${memberCount}+` },
      { label: "Courses & Skill Tracks", value: `${courseCount}+` },
      { label: "Student Projects", value: `${projectCount}+` },
      { label: "Committee Moderators", value: String(moderatorCount) },
    ];
  } catch {
    // Keep zero fallback if database is unreachable.
  }

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/80 shadow-xs sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-white px-4 py-5 text-center sm:px-6 sm:py-6">
          <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {stat.value}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}

async function CommitteeDirectory() {
  await io();

  let moderators = [];
  let loadError = false;

  try {
    const docs = await db
      .collection("user")
      .find(
        { role: { $in: ["moderator", "mentor"] } },
        {
          projection: {
            name: 1,
            image: 1,
            department: 1,
            semester: 1,
            createdAt: 1,
          },
        }
      )
      .sort({ createdAt: 1 })
      .toArray();

    moderators = docs.map((doc) => ({
      id: String(doc._id),
      name: doc.name || "Club Moderator",
      image: typeof doc.image === "string" ? doc.image : "",
      meta:
        [doc.department, doc.semester].filter(Boolean).join(" • ") ||
        "CPI Polytechnic",
    }));
  } catch {
    loadError = true;
  }

  if (loadError) {
    return (
      <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center text-sm text-rose-700">
        Could not load committee moderators right now.
      </div>
    );
  }

  if (moderators.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white px-6 py-10 text-center shadow-2xs">
        <Users className="mx-auto size-9 text-slate-300" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-slate-800">
          No committee moderators assigned yet
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Users with the Moderator role will appear here automatically as club
          committee members.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {moderators.map((member, index) => {
        const accentClass = ACCENT_PALETTE[index % ACCENT_PALETTE.length];

        return (
          <div
            key={member.id}
            className="flex items-center gap-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-shadow hover:shadow-sm"
          >
            {member.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={member.image}
                alt={member.name}
                className="size-12 shrink-0 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${accentClass}`}
              >
                {getInitials(member.name)}
              </span>
            )}
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-900">
                {member.name}
              </h3>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Club Moderator</span>
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {member.meta}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

async function CampusVisitBar() {
  await io();
  const settings = await getSiteSettings().catch(() => null);

  const labLocation =
    settings?.labLocation || "CST Software & Robotics Lab, CPI";
  const openLabHours =
    settings?.openLabHours || "Sun – Thu • 2:00 PM – 5:00 PM";
  const contactEmail = settings?.contactEmail || "ictclub@cpi.edu.bd";

  return (
    <div className="mt-10 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs md:grid-cols-3">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <MapPin className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-slate-500">Campus Lab</p>
          <p className="text-sm font-semibold text-slate-900">{labLocation}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Clock className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-slate-500">Open Lab Hours</p>
          <p className="text-sm font-semibold text-slate-900">{openLabHours}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Mail className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-slate-500">Contact Email</p>
          <p className="text-sm font-semibold text-slate-900">{contactEmail}</p>
        </div>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Centered Editorial Intro + Live Stat Bar */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-blue-50/50 via-white to-white pt-16 pb-14 sm:pt-24 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-blue-100/40 blur-3xl"
        />

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white px-4 py-1.5 text-xs font-semibold tracking-wider text-blue-700 uppercase shadow-2xs">
            <Sparkles className="size-3.5 text-blue-600" aria-hidden="true" />
            <span>About CPI ICT Hub</span>
          </span>

          <h1 className="mt-6 text-3xl leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem]">
            Built by Students.{" "}
            <span className="text-blue-600">Driven by Code &amp; Craft.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            We are the official ICT Club and Student Learning Community of CPI
            Polytechnic (Dept. of CST)—a launchpad where diploma engineering
            students build real software, prototype hardware, and grow together.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/course"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto"
            >
              <span>Browse Skill Tracks</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/event"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:w-auto"
            >
              <span>Upcoming Events</span>
            </Link>
          </div>
        </div>

        <div className="relative mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white/90" />
            }
          >
            <AboutStatsBar />
          </Suspense>
        </div>
      </section>

      {/* Story & Vertical Timeline Split */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold tracking-widest text-blue-600 uppercase">
              Our Story
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From After-Class Study Sessions to a Campus Tech Hub
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Polytechnic classrooms give students foundational theory, but real
              engineering confidence comes from debugging together, shipping
              projects under deadlines, and learning modern industry tools.
            </p>

            <blockquote className="mt-8 rounded-2xl bg-slate-900 p-6 text-white shadow-lg">
              <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                &ldquo;Our goal is simple: no CPI student should have to figure
                out software engineering, competitive programming, or hardware
                prototyping alone.&rdquo;
              </p>
              <footer className="mt-4 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                CPI ICT Hub Founding Motto
              </footer>
            </blockquote>
          </div>

          <div className="lg:col-span-7">
            <ol className="relative space-y-8 border-l-2 border-blue-100 pl-7">
              {STORY_MILESTONES.map((item) => (
                <li key={item.year} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute top-1 -left-[35px] flex size-4 items-center justify-center rounded-full border-2 border-blue-600 bg-white"
                  >
                    <span className="size-1.5 rounded-full bg-blue-600" />
                  </span>
                  <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                    {item.year}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Bento Program Showcase */}
      <section className="border-y border-slate-200/70 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-widest text-blue-600 uppercase">
                Inside the Club
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                How Students Learn &amp; Build
              </h2>
            </div>
            <Link
              href="/course"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>See Current Cohorts</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-600 to-blue-700 p-7 text-white shadow-sm lg:col-span-7">
              <div>
                <div className="flex size-10 items-center justify-center rounded-xl bg-white/15">
                  <Code2 className="size-5 text-white" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-2xl font-bold">
                  Structured Skill Cohorts &amp; Code Reviews
                </h3>
                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-blue-100">
                  Guided 6-to-12 week tracks led by club moderators covering
                  full-stack web engineering, applied ML, and cloud containers.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  "React & Next.js",
                  "Python & AI",
                  "Linux & Docker",
                  "PostgreSQL",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-slate-900 p-7 text-white shadow-sm lg:col-span-5">
              <div>
                <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/15">
                  <Cpu className="size-5 text-cyan-300" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-xl font-bold">
                  Robotics &amp; IoT Prototyping Lab
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Shared lab hardware kits with ESP32 boards, ultrasonic
                  sensors, and MQTT telemetry dashboards for campus automation
                  builds.
                </p>
              </div>
              <p className="mt-6 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                Hardware Kits Provided in Lab
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-2xs lg:col-span-5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-blue-600">
                <Terminal className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Competitive Programming Squad
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Bi-weekly VJudge contests, algorithm walkthroughs, and team
                training for national inter-polytechnic programming contests.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-2xs lg:col-span-7">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Trophy className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Hackathons, Tech Expos &amp; Open-Source Campus Tools
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                From our Smart Attendance Tracker to CPI NoteShare, students
                collaborate in cross-semester teams to build tools actually used
                across campus.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values — Minimal Numbered Columns */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-widest text-blue-600 uppercase">
              Our Principles
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              How We Operate
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {CORE_VALUES.map((item) => (
              <div
                key={item.number}
                className="border-t-2 border-slate-200 pt-5"
              >
                <span className="font-mono text-xs font-bold text-blue-600">
                  {item.number}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Club Committee (Moderators) & Campus Visit Bar */}
      <section className="border-t border-slate-200/70 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-widest text-blue-600 uppercase">
              Committee
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Club Committee (Moderators)
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Club members serving as active Moderators coordinate courses,
              workshops, and student projects.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((slot) => (
                  <div
                    key={slot}
                    className="h-20 animate-pulse rounded-xl border border-slate-200/80 bg-white"
                  />
                ))}
              </div>
            }
          >
            <CommitteeDirectory />
          </Suspense>

          <Suspense
            fallback={
              <div className="mt-10 h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
            }
          >
            <CampusVisitBar />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
