"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Clock,
  Download,
  Loader2,
  Mail,
  Phone,
  Search,
  Trash2,
  User,
  Users,
} from "lucide-react";
import {
  getCourseById,
  getCourseEnrolledStudents,
  removeEnrolledStudent,
} from "@/lib/action/course";

function extractId(idOrObj) {
  if (!idOrObj) return "";
  if (typeof idOrObj === "object" && idOrObj.$oid) return idOrObj.$oid;
  return String(idOrObj);
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  return parts
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatDate(dateField) {
  const raw =
    typeof dateField === "object" && dateField?.$date
      ? dateField.$date
      : dateField;
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function CourseEnrolledStudents() {
  const params = useParams();
  const courseId = Array.isArray(params?.courseId)
    ? params.courseId[0]
    : params?.courseId;

  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");
  const [actionError, setActionError] = useState("");
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  useEffect(() => {
    if (!courseId) return;

    let cancelled = false;

    Promise.all([
      getCourseById(courseId),
      getCourseEnrolledStudents(courseId),
    ])
      .then(([courseData, enrolledList]) => {
        if (cancelled) return;
        setCourse(courseData);
        setStudents(Array.isArray(enrolledList) ? enrolledList : []);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Failed to load enrolled students.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const handleRemoveStudent = async (studentRecord) => {
    const recordId = extractId(studentRecord?._id ?? studentRecord?.id);
    if (!recordId || removingId) return;

    setRemovingId(recordId);
    setActionError("");

    try {
      const targetCourseId = extractId(studentRecord?.courseId) || courseId;
      const result = await removeEnrolledStudent(recordId, targetCourseId);
      setStudents((prev) =>
        prev.filter((item) => extractId(item?._id ?? item?.id) !== recordId)
      );
      setCourse((prev) => {
        if (!prev) return prev;
        if (typeof result?.seatsLeft === "number") {
          return { ...prev, seatsLeft: result.seatsLeft };
        }
        const currentSeats = Number(prev.seatsLeft);
        if (!Number.isFinite(currentSeats)) return prev;
        return { ...prev, seatsLeft: currentSeats + 1 };
      });
    } catch (err) {
      setActionError(err?.message || "Failed to remove student.");
    } finally {
      setRemovingId("");
    }
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredStudents = students.filter((student) => {
    if (!query) return true;
    return (
      student.fullName?.toLowerCase().includes(query) ||
      student.studentId?.toLowerCase().includes(query) ||
      student.email?.toLowerCase().includes(query) ||
      student.phone?.toLowerCase().includes(query) ||
      student.department?.toLowerCase().includes(query) ||
      student.semester?.toLowerCase().includes(query)
    );
  });

  const handleDownloadPdf = async () => {
    if (isExportingPdf || filteredStudents.length === 0) return;

    setIsExportingPdf(true);
    setActionError("");

    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "pt",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 40;

      doc.setFillColor(37, 99, 235);
      doc.rect(marginX, 34, 4, 44, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(37, 99, 235);
      doc.text("CPI ICT HUB • ENROLLED STUDENTS REPORT", marginX + 14, 46);

      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text(course?.title || "Course Students", marginX + 14, 67);

      const metaParts = [
        course?.category ? `Category: ${course.category}` : "",
        course?.instructor ? `Instructor: ${course.instructor}` : "",
        course?.duration ? `Duration: ${course.duration}` : "",
        `Students: ${filteredStudents.length}${
          query ? ` (filtered from ${students.length})` : ""
        }`,
      ].filter(Boolean);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(metaParts.join("   |   "), marginX, 96);
      doc.text(
        `Exported: ${new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}`,
        pageWidth - marginX,
        96,
        { align: "right" }
      );

      const rows = filteredStudents.map((student, index) => [
        String(index + 1),
        student.fullName || "N/A",
        student.studentId || "N/A",
        student.department || "N/A",
        student.semester || "N/A",
        student.email || "N/A",
        student.phone || "N/A",
        formatDate(student.selectedAt || student.appliedAt),
      ]);

      autoTable(doc, {
        startY: 112,
        margin: { left: marginX, right: marginX, bottom: 42 },
        head: [
          [
            "#",
            "Student Name",
            "Student ID",
            "Department",
            "Semester",
            "Email",
            "Phone",
            "Enrolled On",
          ],
        ],
        body: rows,
        styles: {
          font: "helvetica",
          fontSize: 9,
          cellPadding: 7,
          textColor: [30, 41, 59],
          lineColor: [226, 232, 240],
          lineWidth: 0.5,
          valign: "middle",
        },
        headStyles: {
          fillColor: [37, 99, 235],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 9,
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { cellWidth: 28, halign: "center" },
          1: { cellWidth: 115 },
          2: { cellWidth: 72 },
          3: { cellWidth: 145 },
          4: { cellWidth: 76 },
          5: { cellWidth: 145 },
          6: { cellWidth: 85 },
          7: { cellWidth: "auto" },
        },
      });

      const totalPages = doc.getNumberOfPages();
      for (let page = 1; page <= totalPages; page += 1) {
        doc.setPage(page);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `Page ${page} of ${totalPages}`,
          pageWidth - marginX,
          pageHeight - 20,
          { align: "right" }
        );
      }

      const slug = String(course?.title || "course")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      doc.save(`${slug || "course"}-enrolled-students.pdf`);
    } catch (err) {
      setActionError(err?.message || "Failed to generate PDF.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl py-12 text-center text-sm text-slate-500">
        Loading enrolled students...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl space-y-4">
        <Link
          href="/dashboard/moderator/all-course"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to All Courses</span>
        </Link>
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      <div>
        <Link
          href="/dashboard/moderator/all-course"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to All Courses</span>
        </Link>

        <div className="mt-3 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <BookOpen className="size-3.5" aria-hidden="true" />
                <span>{course?.category || "Course"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Users className="size-3.5" aria-hidden="true" />
                <span>{students.length} Enrolled</span>
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
              {course?.title || "Course Students"}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-500">
              {course?.instructor && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="size-3.5 text-blue-600" aria-hidden="true" />
                  <span>{course.instructor}</span>
                </span>
              )}
              {course?.duration && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-blue-600" aria-hidden="true" />
                  <span>
                    {course.duration}
                    {course.schedule ? ` • ${course.schedule}` : ""}
                  </span>
                </span>
              )}
              {course?.seatsLeft !== undefined && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar
                    className="size-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>
                    {Number(course.seatsLeft) <= 0
                      ? "No seats left"
                      : `${course.seatsLeft} seats left`}
                  </span>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isExportingPdf || filteredStudents.length === 0}
              onClick={handleDownloadPdf}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExportingPdf ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-4" aria-hidden="true" />
              )}
              <span>{isExportingPdf ? "Generating PDF..." : "Download PDF"}</span>
            </button>

            <Link
              href="/dashboard/moderator/course-applications"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
            >
              <ClipboardCheck className="size-4 text-blue-600" aria-hidden="true" />
              <span>Review Applications</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, roll, department, email..."
            aria-label="Search enrolled students"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>

        <p className="text-xs font-medium text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-900">
            {filteredStudents.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-900">
            {students.length}
          </span>{" "}
          students
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {actionError}
        </div>
      )}

      {students.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <Users
            className="mx-auto size-10 text-slate-300"
            aria-hidden="true"
          />
          <p className="mt-3 text-base font-semibold text-slate-900">
            No students enrolled in this course yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Approved applicants for this course will appear here automatically.
          </p>
          <Link
            href="/dashboard/moderator/course-applications"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            <ClipboardCheck className="size-4" aria-hidden="true" />
            <span>Go to Course Applications</span>
          </Link>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-xs">
          No enrolled students match &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredStudents.map((student, index) => {
              const recordId = extractId(student?._id ?? student?.id);
              const isRemoving = removingId === recordId;

              return (
                <div
                  key={`mobile-${recordId || `${student.studentId}-${index}`}`}
                  className="space-y-3 p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                      {getInitials(student.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {student.fullName || "Unknown Student"}
                      </p>
                      <p className="text-xs text-slate-500">
                        ID: {student.studentId || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 rounded-xl bg-slate-50/70 p-3 text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">
                      {student.department || "N/A"}
                      {student.semester ? ` • ${student.semester}` : ""}
                    </p>
                    <p className="inline-flex items-center gap-1.5 break-all">
                      <Mail
                        className="size-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{student.email || "N/A"}</span>
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <Phone
                        className="size-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{student.phone || "N/A"}</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Enrolled on{" "}
                      {formatDate(student.selectedAt || student.appliedAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isRemoving}
                    onClick={() => handleRemoveStudent(student)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isRemoving ? (
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    )}
                    <span>{isRemoving ? "Removing..." : "Remove Student"}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Department &amp; Semester</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Enrolled On</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student, index) => {
                  const recordId = extractId(student?._id ?? student?.id);
                  const isRemoving = removingId === recordId;

                  return (
                    <tr
                      key={recordId || `${student.studentId}-${index}`}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                            {getInitials(student.fullName)}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {student.fullName || "Unknown Student"}
                            </p>
                            <p className="text-xs text-slate-500">
                              ID: {student.studentId || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p className="font-semibold text-slate-800">
                          {student.department || "N/A"}
                        </p>
                        <p className="mt-0.5 text-slate-500">
                          {student.semester || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p className="inline-flex items-center gap-1.5">
                          <Mail
                            className="size-3.5 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{student.email || "N/A"}</span>
                        </p>
                        <p className="mt-1 flex items-center gap-1.5">
                          <Phone
                            className="size-3.5 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{student.phone || "N/A"}</span>
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs font-medium text-slate-600">
                        {formatDate(student.selectedAt || student.appliedAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={isRemoving}
                          onClick={() => handleRemoveStudent(student)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isRemoving ? (
                            <Loader2
                              className="size-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          )}
                          <span>{isRemoving ? "Removing..." : "Remove"}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
