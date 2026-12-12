"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DEPARTMENTS, SEMESTERS } from "@/data/studentOptions";

const LEVEL_STYLES = {
  Beginner: "bg-cyan-100/80 text-cyan-900",
  Intermediate: "bg-orange-100/80 text-orange-900",
  Advanced: "bg-rose-100/80 text-rose-900",
};

// All course card details stored in one array — replace with API data later
const COURSES_DATA = [
  {
    id: "modern-frontend-react-tailwind",
    category: "Web Dev",
    level: "Beginner",
    title: "Modern Frontend with React & Tailwind",
    description:
      "Build responsive, accessible web applications from scratch using modern React components and Tailwind CSS.",
    imageSrc: "/images/courses/course-frontend.jpg",
    imageAlt: "Modern Frontend with React and Tailwind workspace",
    duration: "8 Weeks",
    schedule: "Sun & Tue • 3:00 PM",
    seatsLeft: 12,
    instructor: "Tanvir Ahmed",
    topics: ["HTML5/CSS3", "React 19", "Tailwind CSS", "REST APIs"],
    details: [
      "Build 3 responsive UI projects with React & Tailwind CSS",
      "Weekly live code reviews and mentor feedback",
      "Beginner friendly — only basic HTML/CSS required",
    ],
  },
  {
    id: "data-structures-applied-ml",
    category: "Python & AI",
    level: "Intermediate",
    title: "Data Structures & Applied Machine Learning",
    description:
      "Master Python algorithms, pandas, and scikit-learn for real-world polytechnic engineering challenges.",
    imageSrc: "/images/courses/course-ml.jpg",
    imageAlt: "Python and Applied Machine Learning analytics workspace",
    duration: "10 Weeks",
    schedule: "Mon & Wed • 3:30 PM",
    seatsLeft: 9,
    instructor: "Nusrat Jahan",
    topics: ["Python", "Data Structures", "Pandas", "Scikit-learn"],
    details: [
      "Hands-on notebooks covering preprocessing, trees & regression",
      "Capstone dataset modeling & accuracy evaluation",
      "Requires basic Python syntax familiarity",
    ],
  },
  {
    id: "embedded-systems-esp32-arduino",
    category: "IoT & Hardware",
    level: "Beginner",
    title: "Embedded Systems with ESP32 & Arduino",
    description:
      "Connect sensors, actuators, and cloud dashboards to build smart campus automation solutions.",
    imageSrc: "/images/courses/course-iot.jpg",
    imageAlt: "ESP32 and Arduino electronics prototyping lab",
    duration: "6 Weeks",
    schedule: "Thu • 2:00 PM",
    seatsLeft: 15,
    instructor: "Mahmudul Hasan",
    topics: ["C/C++", "ESP32", "MQTT", "Sensor Integration"],
    details: [
      "Lab kits with ESP32, OLED & sensor modules provided in class",
      "Send live telemetry to web dashboards over Wi-Fi & MQTT",
      "Demo Day showcase at CPI Robotics & IoT Lab",
    ],
  },
  {
    id: "linux-admin-docker-containers",
    category: "DevOps",
    level: "Advanced",
    title: "Linux Administration & Docker Containers",
    description:
      "Deploy scalable microservices using Ubuntu Server, Docker Compose, and automated CI/CD workflows.",
    imageSrc: "/images/courses/course-devops.jpg",
    imageAlt: "Linux terminal and Docker microservices workstation",
    duration: "8 Weeks",
    schedule: "Tue & Thu • 4:00 PM",
    seatsLeft: 7,
    instructor: "Rafiqul Islam",
    topics: ["Ubuntu CLI", "Docker", "Nginx", "GitHub Actions"],
    details: [
      "Configure Ubuntu servers, SSH hardening & Nginx reverse proxy",
      "Containerize multi-service apps with Docker Compose",
      "Automate build & deploy pipelines via GitHub Actions",
    ],
  },
  {
    id: "competitive-programming-cpp",
    category: "CS & Algorithms",
    level: "Intermediate",
    title: "Competitive Programming & Problem Solving",
    description:
      "Sharpen algorithmic thinking with graph theory, dynamic programming, and ICPC-style contest practice.",
    imageSrc: "/images/courses/course-cp.jpg",
    imageAlt: "Competitive programming code and algorithm notes",
    duration: "12 Weeks",
    schedule: "Sat • 10:00 AM",
    seatsLeft: 18,
    instructor: "Farhan Sadik",
    topics: ["C++ STL", "Graphs", "DP", "Binary Search"],
    details: [
      "Bi-weekly rated mock contests on Codeforces & VJudge",
      "Step-by-step editorial walkthroughs after every contest",
      "Selection track for CPI Inter-Polytechnic ICPC teams",
    ],
  },
  {
    id: "fullstack-nextjs-postgresql",
    category: "Web Dev",
    level: "Intermediate",
    title: "Full-Stack Web Apps with Next.js & PostgreSQL",
    description:
      "Architect end-to-end production apps with Server Components, authentication, and relational databases.",
    imageSrc: "/images/courses/course-fullstack.jpg",
    imageAlt: "Full-stack Next.js and PostgreSQL dashboard preview",
    duration: "10 Weeks",
    schedule: "Sun & Wed • 4:00 PM",
    seatsLeft: 10,
    instructor: "Sadia Afrin",
    topics: ["Next.js", "PostgreSQL", "Auth", "Deployment"],
    details: [
      "Design relational schemas, REST routes & session auth",
      "Build & deploy a complete team portal to production",
      "Certificate of completion & GitHub code review",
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
  motivation: "",
};

export default function CourseCatalog({ courses = COURSES_DATA }) {
  const searchParams = useSearchParams();
  const applyParam = searchParams.get("apply");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("all");

  const [selectedCourseId, setSelectedCourseId] = useState(() => {
    if (!applyParam) return null;
    return courses.some((course) => course.id === applyParam)
      ? applyParam
      : null;
  });

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submittedCourseIds, setSubmittedCourseIds] = useState([]);
  const [lastSubmittedApplication, setLastSubmittedApplication] =
    useState(null);

  const selectedCourse =
    courses.find((course) => course.id === selectedCourseId) ?? null;

  useEffect(() => {
    if (!selectedCourseId) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedCourseId(null);
        setFormError("");
        setLastSubmittedApplication(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCourseId]);

  const categories = [
    "All",
    ...Array.from(new Set(courses.map((course) => course.category))),
  ];

  const filteredCourses = courses.filter((course) => {
    const matchesCategory =
      selectedCategory === "All" || course.category === selectedCategory;
    const matchesLevel =
      selectedLevel === "all" || course.level === selectedLevel;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      course.title.toLowerCase().includes(query) ||
      course.description.toLowerCase().includes(query) ||
      course.instructor.toLowerCase().includes(query) ||
      course.topics?.some((topic) => topic.toLowerCase().includes(query)) ||
      course.details?.some((detail) => detail.toLowerCase().includes(query));

    return matchesCategory && matchesLevel && matchesSearch;
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError("");
  };

  const openApplicationModal = (courseId) => {
    setSelectedCourseId(courseId);
    setFormError("");
    setLastSubmittedApplication(null);
  };

  const closeApplicationModal = () => {
    setSelectedCourseId(null);
    setFormError("");
    setLastSubmittedApplication(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedCourse) return;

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

    const applicationPayload = {
      courseId: selectedCourse.id,
      courseTitle: selectedCourse.title,
      ...formData,
    };

    setSubmittedCourseIds((prev) =>
      prev.includes(selectedCourse.id) ? prev : [...prev, selectedCourse.id]
    );
    setLastSubmittedApplication(applicationPayload);
    setFormData(INITIAL_FORM);
  };

  return (
    <div className="bg-slate-50/50">
      <section className="border-b border-slate-200/80 bg-gradient-to-br from-slate-50/80 via-white to-blue-50/60 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-blue-800 uppercase">
            <Sparkles className="size-3.5 text-blue-600" aria-hidden="true" />
            <span>CPI ICT Hub • Skill Tracks</span>
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Courses &amp; Cohort Applications
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Browse hands-on workshops and structured cohorts led by CPI
            Polytechnic mentors. Choose a track and submit your student
            application in seconds.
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
                  placeholder="Search courses, topics, or instructors..."
                  aria-label="Search courses"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div className="w-full md:w-52">
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  aria-label="Filter by difficulty level"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                >
                  <option value="all">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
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
                {filteredCourses.length}
              </span>{" "}
              {filteredCourses.length === 1 ? "course" : "courses"}
            </p>
            {submittedCourseIds.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                <span>
                  {submittedCourseIds.length}{" "}
                  {submittedCourseIds.length === 1
                    ? "application"
                    : "applications"}{" "}
                  submitted
                </span>
              </span>
            )}
          </div>

          {filteredCourses.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
              <p className="text-base font-semibold text-slate-900">
                No courses match your filters
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                Try clearing your search term or switching category and level
                filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setSelectedLevel("all");
                }}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => {
                const isApplied = submittedCourseIds.includes(course.id);
                const levelClass =
                  LEVEL_STYLES[course.level] ?? "bg-slate-100 text-slate-700";
                const isExternalImage =
                  typeof course.imageSrc === "string" &&
                  (course.imageSrc.startsWith("http://") ||
                    course.imageSrc.startsWith("https://"));

                return (
                  <article
                    key={course.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md"
                  >
                    {course.imageSrc && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={course.imageSrc}
                          alt={course.imageAlt ?? course.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          unoptimized={isExternalImage}
                          className="object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {course.category}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            levelClass
                          )}
                        >
                          {course.level}
                        </span>
                      </div>

                      <h2 className="mt-4 text-lg leading-snug font-bold text-slate-900">
                        {course.title}
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {course.description}
                      </p>

                      {course.details?.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-slate-600">
                          {course.details.map((detail) => (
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

                      {course.topics?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {course.topics.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-md bg-indigo-50/80 px-2.5 py-1 text-xs font-medium text-slate-700"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto pt-5">
                        <div className="grid grid-cols-2 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock
                              className="size-3.5 text-blue-600"
                              aria-hidden="true"
                            />
                            <span>{course.duration}</span>
                          </span>
                          <span className="inline-flex items-center justify-end gap-1.5">
                            <User
                              className="size-3.5 text-blue-600"
                              aria-hidden="true"
                            />
                            <span className="truncate">{course.instructor}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar
                              className="size-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="truncate">{course.schedule}</span>
                          </span>
                          <span className="inline-flex items-center justify-end gap-1.5">
                            <Users
                              className="size-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                            <span>{course.seatsLeft} seats left</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openApplicationModal(course.id)}
                          className={cn(
                            "mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white transition-colors",
                            isApplied
                              ? "bg-emerald-600 hover:bg-emerald-700"
                              : "bg-blue-600 hover:bg-blue-700"
                          )}
                        >
                          {isApplied ? (
                            <>
                              <CheckCircle2
                                className="size-4"
                                aria-hidden="true"
                              />
                              <span>Applied — View / Reapply</span>
                            </>
                          ) : (
                            "Apply for Course"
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

      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeApplicationModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-apply-modal-title"
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <button
              type="button"
              onClick={closeApplicationModal}
              aria-label="Close application modal"
              className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            {lastSubmittedApplication ? (
              <div>
                <div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="size-6" aria-hidden="true" />
                </div>
                <h2
                  id="course-apply-modal-title"
                  className="mt-3 text-xl font-bold text-slate-900"
                >
                  Application Submitted!
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Thank you,{" "}
                  <span className="font-semibold text-slate-900">
                    {lastSubmittedApplication.fullName}
                  </span>
                  . Your application for{" "}
                  <span className="font-semibold text-slate-900">
                    {lastSubmittedApplication.courseTitle}
                  </span>{" "}
                  has been recorded.
                </p>

                <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">
                      Student ID:
                    </span>{" "}
                    {lastSubmittedApplication.studentId}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Department:
                    </span>{" "}
                    {lastSubmittedApplication.department}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">
                      Semester:
                    </span>{" "}
                    {lastSubmittedApplication.semester}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Email:</span>{" "}
                    {lastSubmittedApplication.email}
                  </p>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={closeApplicationModal}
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
                    {selectedCourse.category}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      LEVEL_STYLES[selectedCourse.level] ??
                        "bg-slate-100 text-slate-700"
                    )}
                  >
                    {selectedCourse.level}
                  </span>
                </div>

                <h2
                  id="course-apply-modal-title"
                  className="mt-2 text-xl font-bold text-slate-900"
                >
                  Apply for {selectedCourse.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {selectedCourse.duration} • Instructor:{" "}
                  {selectedCourse.instructor} ({selectedCourse.schedule})
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="apply-full-name"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Full Name *
                    </label>
                    <input
                      id="apply-full-name"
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
                        htmlFor="apply-student-id"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Roll / Student ID *
                      </label>
                      <input
                        id="apply-student-id"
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
                        htmlFor="apply-phone"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="apply-phone"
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
                      htmlFor="apply-email"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Email Address *
                    </label>
                    <input
                      id="apply-email"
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
                        htmlFor="apply-department"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Department *
                      </label>
                      <select
                        id="apply-department"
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
                        htmlFor="apply-semester"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Semester *
                      </label>
                      <select
                        id="apply-semester"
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
                      htmlFor="apply-motivation"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Why do you want to join? (Optional)
                    </label>
                    <textarea
                      id="apply-motivation"
                      rows={3}
                      value={formData.motivation}
                      onChange={(e) =>
                        updateField("motivation", e.target.value)
                      }
                      placeholder="Share your goals or prior coding/hardware experience..."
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
                      onClick={closeApplicationModal}
                      className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      Submit Application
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
