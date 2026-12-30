"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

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
import { addCourseApplication } from "@/lib/action/course";
import { useSession } from "@/lib/auth-client";

const LEVEL_STYLES = {
  Beginner: "bg-cyan-100/80 text-cyan-900",
  Intermediate: "bg-orange-100/80 text-orange-900",
  Advanced: "bg-rose-100/80 text-rose-900",
};

function getCourseId(course) {
  const raw = course?._id?.$oid ?? course?._id ?? course?.id ?? course?.title ?? "";
  return String(raw).trim();
}

function hasNoSeatsLeft(course) {
  if (
    !course ||
    course.seatsLeft === undefined ||
    course.seatsLeft === null ||
    course.seatsLeft === ""
  ) {
    return false;
  }
  const parsed = Number(course.seatsLeft);
  return Number.isFinite(parsed) && parsed <= 0;
}

function createInitialForm(sessionEmail = "") {
  return {
    fullName: "",
    studentId: "",
    email: sessionEmail,
    phone: "",
    department: "",
    semester: "",
    motivation: "",
  };
}

export default function CourseCatalog({
  courses = [],
  initialAppliedCourseIds = [],
  initialAuthenticated = false,
}) {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();
  const isAuthenticated = session
    ? Boolean(session.user)
    : isSessionPending
      ? initialAuthenticated
      : false;
  const sessionEmail = session?.user?.email || "";

  const searchParams = useSearchParams();
  const applyParam = searchParams.get("apply");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("all");

  const [submittedCourseIds, setSubmittedCourseIds] = useState(() =>
    Array.from(new Set(initialAppliedCourseIds.map((id) => String(id).trim()).filter(Boolean)))
  );
  const [selectedCourseId, setSelectedCourseId] = useState(() => {
    if (!applyParam) return null;
    if (initialAppliedCourseIds.includes(applyParam)) return null;
    const target = courses.find((course) => getCourseId(course) === applyParam);
    return target && !hasNoSeatsLeft(target) ? applyParam : null;
  });

  const [formData, setFormData] = useState(() => createInitialForm(sessionEmail));
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmittedApplication, setLastSubmittedApplication] =
    useState(null);

  useEffect(() => {
    if (!sessionEmail) return;
    let active = true;

    fetch("/api/course-applications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.appliedCourseIds)) return;
        const normalized = data.appliedCourseIds
          .map((id) => String(id).trim())
          .filter(Boolean);
        setSubmittedCourseIds((prev) =>
          Array.from(new Set([...prev, ...normalized]))
        );
        setSelectedCourseId((current) =>
          current && normalized.includes(current) ? null : current
        );
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [sessionEmail]);

  const selectedCourse = isAuthenticated
    ? (courses.find((course) => getCourseId(course) === selectedCourseId) ??
      null)
    : null;

  useEffect(() => {
    if (applyParam && !isSessionPending && !isAuthenticated) {
      router.replace(
        `/sign-in?callbackUrl=${encodeURIComponent(`/course?apply=${applyParam}`)}`
      );
    }
  }, [applyParam, isSessionPending, isAuthenticated, router]);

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

  const filteredCourses = courses.filter((course) => {
    const matchesLevel =
      selectedLevel === "all" || course.level === selectedLevel;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      course.title?.toLowerCase().includes(query) ||
      course.description?.toLowerCase().includes(query) ||
      course.instructor?.toLowerCase().includes(query) ||
      course.topics?.some((topic) => topic.toLowerCase().includes(query)) ||
      course.details?.some((detail) => detail.toLowerCase().includes(query));

    return matchesLevel && matchesSearch;
  });

  const updateField = (field, value) => {
    if (field === "email") return; // ইমেইল এডিট করা যাবে না
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError("");
  };

  const openApplicationModal = (courseId) => {
    const target = courses.find((course) => getCourseId(course) === courseId);
    if (hasNoSeatsLeft(target) || submittedCourseIds.includes(courseId)) return;

    if (!isAuthenticated) {
      router.push(
        `/sign-in?callbackUrl=${encodeURIComponent(`/course?apply=${courseId}`)}`
      );
      return;
    }

    setSelectedCourseId(courseId);
    setFormError("");
    setLastSubmittedApplication(null);
    setFormData((prev) => ({
      ...createInitialForm(sessionEmail),
      email: sessionEmail || prev.email,
    }));
  };

  const closeApplicationModal = () => {
    setSelectedCourseId(null);
    setFormError("");
    setLastSubmittedApplication(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedCourse || isSubmitting) return;

    if (!isAuthenticated) {
      const targetId = getCourseId(selectedCourse);
      router.push(
        `/sign-in?callbackUrl=${encodeURIComponent(`/course?apply=${targetId}`)}`
      );
      return;
    }

    if (submittedCourseIds.includes(getCourseId(selectedCourse))) {
      setFormError("You have already applied for this course.");
      return;
    }

    if (hasNoSeatsLeft(selectedCourse)) {
      setFormError("Sorry, all seats for this course are currently filled.");
      return;
    }

    const finalEmail = (sessionEmail || formData.email || "").trim();

    if (
      !formData.fullName.trim() ||
      !formData.studentId.trim() ||
      !finalEmail ||
      !formData.phone.trim() ||
      !formData.department ||
      !formData.semester
    ) {
      setFormError("Please fill in all required student details.");
      return;
    }

    const fd = new FormData(event.currentTarget);
    const data = Object.fromEntries(fd.entries());

    const activeId = getCourseId(selectedCourse);
    const applicationPayload = {
      courseId: activeId,
      courseTitle: selectedCourse.title,
      ...formData,
      ...data,
      email: finalEmail,
    };

    try {
      setIsSubmitting(true);
      setFormError("");

      await addCourseApplication(applicationPayload);

      setSubmittedCourseIds((prev) =>
        prev.includes(activeId) ? prev : [...prev, activeId],
      );
      setLastSubmittedApplication(applicationPayload);
      setFormData(createInitialForm(sessionEmail));
    } catch (error) {
      if (error?.status === 409) {
        setSubmittedCourseIds((prev) =>
          prev.includes(activeId) ? prev : [...prev, activeId]
        );
      }
      setFormError(error?.message || "Failed to submit application.");
    } finally {
      setIsSubmitting(false);
    }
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
                Try clearing your search term or switching the level filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedLevel("all");
                }}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course, index) => {
                const courseId = getCourseId(course);
                const courseKey =
                  course._id ??
                  course.id ??
                  `${course.title ?? "course"}-${index}`;
                const isApplied = submittedCourseIds.includes(courseId);
                const isSeatsFull = hasNoSeatsLeft(course);
                const levelClass =
                  LEVEL_STYLES[course.level] ?? "bg-slate-100 text-slate-700";
                const isUnoptimizedImage =
                  typeof course.imageSrc === "string" &&
                  (course.imageSrc.startsWith("http://") ||
                    course.imageSrc.startsWith("https://") ||
                    course.imageSrc.startsWith("data:") ||
                    course.imageSrc.endsWith(".svg"));

                return (
                  <article
                    key={courseKey}
                    className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md"
                  >
                    {course.imageSrc && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={course.imageSrc}
                          alt={course.imageAlt ?? course.title}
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
                          {course.category}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            levelClass,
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
                          {course.details.map((detail, detailIndex) => (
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

                      {course.topics?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {course.topics.map((topic, topicIndex) => (
                            <span
                              key={`${topic}-${topicIndex}`}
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
                            <span className="truncate">
                              {course.instructor}
                            </span>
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
                            <span
                              className={
                                isSeatsFull ? "font-semibold text-rose-600" : ""
                              }
                            >
                              {isSeatsFull
                                ? "0 seats (Full)"
                                : `${course.seatsLeft} seats`}
                            </span>
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={isSeatsFull || isApplied}
                          onClick={() => openApplicationModal(courseId)}
                          className={cn(
                            "mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors",
                            isApplied
                              ? "cursor-not-allowed border border-emerald-200 bg-emerald-50 text-emerald-700"
                              : isSeatsFull
                                ? "cursor-not-allowed bg-slate-200 text-slate-500"
                                : "cursor-pointer bg-blue-600 text-white hover:bg-blue-700",
                          )}
                        >
                          {isApplied ? (
                            <>
                              <CheckCircle2
                                className="size-4"
                                aria-hidden="true"
                              />
                              <span>Already Applied</span>
                            </>
                          ) : isSeatsFull ? (
                            "Seats Full"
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
                        "bg-slate-100 text-slate-700",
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
                      name="fullName"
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
                        name="studentId"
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
                        name="phone"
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
                      name="email"
                      type="email"
                      required
                      readOnly
                      aria-readonly="true"
                      value={sessionEmail || formData.email}
                      placeholder="Signed-in email"
                      className="mt-1.5 h-9 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3 text-sm text-slate-600 focus:outline-none"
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
                        name="department"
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
                        name="semester"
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
                      name="motivation"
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
                      disabled={isSubmitting}
                      onClick={closeApplicationModal}
                      className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isSubmitting ? "Submitting..." : "Submit Application"}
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