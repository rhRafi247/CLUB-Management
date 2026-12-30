import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { COURSES, COURSE_LEVEL_STYLES } from "@/data/courses";

const DEFAULT_FEATURED_COURSES = COURSES.filter((course) => course.featured);

export default function FeaturedCourses({
  courses = DEFAULT_FEATURED_COURSES,
}) {
  return (
    <section
      aria-labelledby="featured-courses-heading"
      className="bg-white py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-blue-600 uppercase">
              01 / Skill Tracks
            </p>
            <h2
              id="featured-courses-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
            >
              Featured Courses
            </h2>
          </div>

          <Link
            href="/course"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700"
          >
            <span>View All Courses</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200/80 bg-slate-50/50 px-6 py-10 text-center text-sm text-slate-500">
            No courses available right now. Check back soon!
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course, index) => {
              const courseId = String(course?._id ?? course?.id ?? "");
              const levelClass =
                COURSE_LEVEL_STYLES[course.level] ??
                "bg-slate-100 text-slate-700";

              return (
                <article
                  key={courseId || course.title || `featured-course-${index}`}
                  className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                >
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

                  <h3 className="mt-4 text-lg leading-snug font-bold text-slate-900">
                    {course.title}
                  </h3>

                  <p className="mt-2.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {course.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock
                        className="size-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{course.duration}</span>
                    </span>
                    <span className="truncate">{course.instructor}</span>
                  </div>

                  <Link
                    href={`/course?apply=${encodeURIComponent(courseId)}`}
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "lg" }),
                      "mt-4 h-10 w-full rounded-lg bg-indigo-50/90 text-sm font-semibold text-slate-900 transition-colors hover:bg-blue-600 hover:text-white"
                    )}
                  >
                    Apply Now
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
