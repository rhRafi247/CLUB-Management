"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DEPARTMENTS, SEMESTERS } from "@/data/studentOptions";

const STATUS_STYLES = {
  "Registration Open": "bg-emerald-100/80 text-emerald-900",
  Upcoming: "bg-blue-100/80 text-blue-900",
  Closed: "bg-amber-100/80 text-amber-900",
  Completed: "bg-slate-200/80 text-slate-700",
};

// Seed/fallback details used when no `events` prop is passed — the /event page
// fetches real events from the API and passes them in, so editing this only
// affects the default fallback.
const EVENTS_DATA = [
  {
    id: "cpi-intra-polytechnic-hackathon-2026",
    category: "Hackathon",
    status: "Registration Open",
    title: "CPI Intra-Polytechnic Hackathon 2026",
    description:
      "A 12-hour team sprint to build practical software and campus-automation prototypes solving real polytechnic challenges.",
    imageSrc: "/images/events/event-hackathon.svg",
    imageAlt: "Students collaborating at CPI Intra-Polytechnic Hackathon",
    date: "Jan 24, 2026",
    time: "9:00 AM – 9:00 PM",
    venue: "CPI Central Auditorium",
    seatsLeft: 18,
    tags: ["Teams of 2-4", "Web & IoT", "Prize Pool"],
    details: [
      "Open to all CPI departments (2 to 4 members per team)",
      "Lunch, mentorship check-ins & certificates included",
      "Top 3 teams win hardware kits & incubation support",
    ],
  },
  {
    id: "git-github-open-source-bootcamp",
    category: "Workshop",
    status: "Registration Open",
    title: "Git, GitHub & Open Source Bootcamp",
    description:
      "Hands-on version control workshop covering branching, pull requests, merge conflict resolution, and team workflows.",
    imageSrc: "/images/events/event-git-github.svg",
    imageAlt: "Mentor guiding students during Git and GitHub workshop",
    date: "Jan 31, 2026",
    time: "2:00 PM – 5:00 PM",
    venue: "CST Software Lab 02",
    seatsLeft: 14,
    tags: ["Beginner Friendly", "Hands-On", "Bring Laptop"],
    details: [
      "Make your first real open-source pull request in class",
      "Set up GitHub Student Developer Pack & portfolio README",
      "Guided by senior CST mentors and alumni contributors",
    ],
  },
  {
    id: "smart-campus-iot-robotics-expo",
    category: "Showcase",
    status: "Upcoming",
    title: "Smart Campus IoT & Robotics Expo",
    description:
      "Live hardware exhibition showcasing student-built ESP32 rovers, smart attendance trackers, and air-quality monitors.",
    imageSrc: "/images/events/event-iot-expo.svg",
    imageAlt: "Student robotics and IoT prototype exhibition table",
    date: "Feb 12, 2026",
    time: "10:30 AM – 4:00 PM",
    venue: "CPI Innovation Corridor",
    seatsLeft: 32,
    tags: ["Hardware Demo", "ESP32", "Open Entry"],
    details: [
      "Live rover navigation & sensor telemetry demonstrations",
      "Project pitch feedback from faculty & industry guests",
      "Student visitor pass & prototype voting included",
    ],
  },
  {
    id: "cpi-speed-programming-contest",
    category: "Contest",
    status: "Registration Open",
    title: "CPI Winter Speed Programming Contest",
    description:
      "Individual 3-hour algorithmic coding contest to sharpen problem-solving speed and select the CPI ICPC squad.",
    imageSrc: "/images/events/event-icpc-contest.svg",
    imageAlt: "Students competing in CPI programming contest lab",
    date: "Feb 20, 2026",
    time: "2:30 PM – 5:30 PM",
    venue: "CST Network Lab 01",
    seatsLeft: 22,
    tags: ["C / C++ / Python", "VJudge", "Individual"],
    details: [
      "6 curated problems ranging from implementation to graphs",
      "Separate beginner & senior division ranklists",
      "Top scorers join the CPI Competitive Programming Cohort",
    ],
  },
  {
    id: "web-security-ethical-hacking-seminar",
    category: "Seminar",
    status: "Upcoming",
    title: "Web Security & OWASP Top 10 Seminar",
    description:
      "Learn how common web vulnerabilities occur and how modern engineers secure APIs, auth flows, and production deployments.",
    imageSrc: "/images/events/event-cybersecurity.svg",
    imageAlt: "Cybersecurity seminar presentation at CPI Polytechnic",
    date: "Mar 05, 2026",
    time: "3:00 PM – 5:00 PM",
    venue: "CST Seminar Room",
    seatsLeft: 28,
    tags: ["Cybersecurity", "OWASP", "Live Demo"],
    details: [
      "Live walkthrough of XSS, SQLi, and JWT security pitfalls",
      "Checklist for hardening Next.js & Node.js applications",
      "Interactive Q&A with guest security engineer",
    ],
  },
  {
    id: "alumni-tech-career-panel",
    category: "Seminar",
    status: "Completed",
    title: "CPI Alumni Tech Career & Internship Panel",
    description:
      "Polytechnic graduates working in software engineering and DevOps shared resume strategies, interview prep, and project advice.",
    imageSrc: "/images/events/event-career-talk.svg",
    imageAlt: "CPI alumni speaking with students during career talk",
    date: "Dec 18, 2025",
    time: "3:00 PM – 5:00 PM",
    venue: "CPI Central Auditorium",
    seatsLeft: 0,
    tags: ["Career Prep", "Alumni", "Q&A"],
    details: [
      "Portfolio & GitHub review tips for diploma engineering students",
      "Roadmap from polytechnic capstone to junior developer roles",
      "Slides and recorded summary shared in club Resources",
    ],
  },
];

const INITIAL_FORM = {
  fullName: "",
  studentId: "",
  email: "",
  phone: "",
  department: "",
  semester: "",
  notes: "",
};

export default function EventCatalog({ events = EVENTS_DATA }) {
  const searchParams = useSearchParams();
  const registerParam = searchParams.get("register");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const [selectedEventId, setSelectedEventId] = useState(() => {
    if (!registerParam) return null;
    const match = events.find((event) => event.id === registerParam);
    return match &&
      match.status !== "Completed" &&
      match.status !== "Closed"
      ? match.id
      : null;
  });

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [registeredEventIds, setRegisteredEventIds] = useState([]);
  const [lastRegistration, setLastRegistration] = useState(null);

  const selectedEvent =
    events.find((event) => event.id === selectedEventId) ?? null;

  useEffect(() => {
    if (!selectedEventId) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedEventId(null);
        setFormError("");
        setLastRegistration(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedEventId]);

  const categories = [
    "All",
    ...Array.from(new Set(events.map((event) => event.category))),
  ];

  const filteredEvents = events.filter((event) => {
    const matchesCategory =
      selectedCategory === "All" || event.category === selectedCategory;
    const matchesStatus =
      selectedStatus === "all" || event.status === selectedStatus;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.venue.toLowerCase().includes(query) ||
      event.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
      event.details?.some((detail) => detail.toLowerCase().includes(query));

    return matchesCategory && matchesStatus && matchesSearch;
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError("");
  };

  const openRegistrationModal = (eventId) => {
    setSelectedEventId(eventId);
    setFormError("");
    setLastRegistration(null);
  };

  const closeRegistrationModal = () => {
    setSelectedEventId(null);
    setFormError("");
    setLastRegistration(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedEvent) return;

    if (
      !formData.fullName.trim() ||
      !formData.studentId.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.department ||
      !formData.semester
    ) {
      setFormError("Please fill in all required student details.");
      return;
    }

    const registrationPayload = {
      eventId: selectedEvent.id,
      eventTitle: selectedEvent.title,
      ...formData,
    };

    setRegisteredEventIds((prev) =>
      prev.includes(selectedEvent.id) ? prev : [...prev, selectedEvent.id]
    );
    setLastRegistration(registrationPayload);
    setFormData(INITIAL_FORM);
  };

  return (
    <div className="bg-slate-50/50">
      <section className="border-b border-slate-200/80 bg-gradient-to-br from-slate-50/80 via-white to-blue-50/60 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-blue-800 uppercase">
            <Sparkles className="size-3.5 text-blue-600" aria-hidden="true" />
            <span>CPI ICT Hub • Workshops &amp; Events</span>
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Events, Hackathons &amp; Workshops
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Join hands-on coding bootcamps, campus hackathons, robotics expos,
            and tech talks organized by CPI ICT Hub.
          </p>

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
                  placeholder="Search events, venues, or topics..."
                  aria-label="Search events"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div className="w-full md:w-56">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  aria-label="Filter by event status"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="Registration Open">Registration Open</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Closed">Closed</option>
                  <option value="Completed">Completed</option>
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
                {filteredEvents.length}
              </span>{" "}
              {filteredEvents.length === 1 ? "event" : "events"}
            </p>
            {registeredEventIds.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                <span>
                  {registeredEventIds.length}{" "}
                  {registeredEventIds.length === 1
                    ? "registration"
                    : "registrations"}{" "}
                  confirmed
                </span>
              </span>
            )}
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
              <p className="text-base font-semibold text-slate-900">
                No events match your filters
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
              {filteredEvents.map((item) => {
                const isRegistered = registeredEventIds.includes(item.id);
                const isCompleted = item.status === "Completed";
                const isRegistrationClosed =
                  isCompleted || item.status === "Closed";
                const statusClass =
                  STATUS_STYLES[item.status] ?? "bg-slate-100 text-slate-700";
                const isUnoptimizedImage =
                  typeof item.imageSrc === "string" &&
                  (item.imageSrc.startsWith("http://") ||
                    item.imageSrc.startsWith("https://") ||
                    item.imageSrc.endsWith(".svg"));

                return (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md"
                  >
                    {item.imageSrc && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={item.imageSrc}
                          alt={item.imageAlt ?? item.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          unoptimized={isUnoptimizedImage}
                          className="object-cover"
                          onError={(e) => {
                            // API documents may reference images missing from
                            // public/; hide the broken img and keep the gray frame.
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {item.category}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            statusClass
                          )}
                        >
                          {item.status}
                        </span>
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
                        <div className="grid grid-cols-2 gap-x-2 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar
                              className="size-3.5 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.date}</span>
                          </span>
                          <span className="inline-flex items-center justify-end gap-1.5">
                            <Clock
                              className="size-3.5 shrink-0 text-blue-600"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.time}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin
                              className="size-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.venue}</span>
                          </span>
                          <span className="inline-flex items-center justify-end gap-1.5">
                            <Users
                              className="size-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span>
                              {isCompleted
                                ? "Event Ended"
                                : `${item.seatsLeft} seats left`}
                            </span>
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={isRegistrationClosed}
                          onClick={() => openRegistrationModal(item.id)}
                          className={cn(
                            "mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors",
                            isRegistrationClosed
                              ? "cursor-not-allowed bg-slate-100 text-slate-500"
                              : isRegistered
                                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                          )}
                        >
                          {isRegistrationClosed ? (
                            "Registration Closed"
                          ) : isRegistered ? (
                            <>
                              <CheckCircle2
                                className="size-4"
                                aria-hidden="true"
                              />
                              <span>Registered — View / Update</span>
                            </>
                          ) : (
                            "Register for Event"
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeRegistrationModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-register-modal-title"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <button
              type="button"
              onClick={closeRegistrationModal}
              aria-label="Close registration modal"
              className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            {lastRegistration ? (
              <div>
                <div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </div>
                <h2
                  id="event-register-modal-title"
                  className="mt-3 text-xl font-bold text-slate-900"
                >
                  Registration Confirmed!
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Thank you,{" "}
                  <span className="font-semibold text-slate-900">
                    {lastRegistration.fullName}
                  </span>
                  . Your seat for{" "}
                  <span className="font-semibold text-slate-900">
                    {lastRegistration.eventTitle}
                  </span>{" "}
                  has been reserved.
                </p>

                <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">
                      Student ID:
                    </span>{" "}
                    {lastRegistration.studentId}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Department:
                    </span>{" "}
                    {lastRegistration.department}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Semester:
                    </span>{" "}
                    {lastRegistration.semester}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Email:</span>{" "}
                    {lastRegistration.email}
                  </p>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={closeRegistrationModal}
                    className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 pr-8">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {selectedEvent.category}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      STATUS_STYLES[selectedEvent.status] ??
                        "bg-slate-100 text-slate-700"
                    )}
                  >
                    {selectedEvent.status}
                  </span>
                </div>

                <h2
                  id="event-register-modal-title"
                  className="mt-2 text-xl font-bold text-slate-900"
                >
                  Register for {selectedEvent.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {selectedEvent.date} • {selectedEvent.time} •{" "}
                  {selectedEvent.venue}
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="event-full-name"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Full Name *
                    </label>
                    <input
                      id="event-full-name"
                      required
                      value={formData.fullName}
                      onChange={(e) => updateField("fullName", e.target.value)}
                      placeholder="e.g. Md. Rakibul Hasan"
                      className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="event-student-id"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Roll / Student ID *
                      </label>
                      <input
                        id="event-student-id"
                        required
                        value={formData.studentId}
                        onChange={(e) =>
                          updateField("studentId", e.target.value)
                        }
                        placeholder="e.g. 654321"
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="event-phone"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="event-phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        placeholder="e.g. 017XXXXXXXX"
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="event-email"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Email Address *
                    </label>
                    <input
                      id="event-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="student@cpi.edu.bd"
                      className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="event-department"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Department *
                      </label>
                      <select
                        id="event-department"
                        required
                        value={formData.department}
                        onChange={(e) =>
                          updateField("department", e.target.value)
                        }
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      >
                        <option value="">Select department</option>
                        {DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="event-semester"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Semester *
                      </label>
                      <select
                        id="event-semester"
                        required
                        value={formData.semester}
                        onChange={(e) =>
                          updateField("semester", e.target.value)
                        }
                        className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                      >
                        <option value="">Select semester</option>
                        {SEMESTERS.map((semester) => (
                          <option key={semester} value={semester}>
                            {semester}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="event-notes"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Team Name / Notes (Optional)
                    </label>
                    <textarea
                      id="event-notes"
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => updateField("notes", e.target.value)}
                      placeholder="Add team members (for hackathons) or any questions..."
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeRegistrationModal}
                      className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      Confirm Registration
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
