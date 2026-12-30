"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import CourseCard from "@/app/components/CourseCard";
import { getData, selectedStudent } from "@/lib/action/course";

function extractId(idOrObj) {
  if (!idOrObj) return "";
  if (typeof idOrObj === "object" && idOrObj.$oid) return idOrObj.$oid;
  return String(idOrObj);
}

function getCourseId(course) {
  return extractId(course?._id || course?.id);
}

export default function AllCourse() {
  const [courses, setCourses] = useState([]);
  const [enrolledCounts, setEnrolledCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Promise callbacks (not await-in-async) so the mount effect below
  // doesn't trip react-hooks/set-state-in-effect.
  const fetchCourses = () =>
    Promise.all([
      getData({ throwOnError: true }),
      selectedStudent().catch(() => []),
    ])
      .then(([courseList, studentsList]) => {
        setCourses(courseList);

        const counts = {};
        if (Array.isArray(studentsList)) {
          for (const student of studentsList) {
            const cId = extractId(student?.courseId);
            if (cId) {
              counts[cId] = (counts[cId] || 0) + 1;
            }
          }
        }
        setEnrolledCounts(counts);
        setError("");
      })
      .catch((err) => {
        setError(err.message || "Failed to fetch courses from the server");
      })
      .finally(() => {
        setLoading(false);
      });

  useEffect(() => {
    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500">
        Loading courses...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">
          All Courses ({courses.length})
        </h2>
        <Link
          href="/dashboard/moderator/add-course"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add Course</span>
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No courses found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const id = getCourseId(course);
            return (
              <CourseCard
                key={id}
                course={course}
                enrolledCount={enrolledCounts[id] ?? 0}
                onCompleted={(courseId) =>
                  setCourses((prev) =>
                    prev.filter((c) => getCourseId(c) !== courseId)
                  )
                }
                onSaved={() => fetchCourses()}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
