import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

/**
 * Home hero banner cloned with a swappable right-side image slot.
 * Pass `imageSrc` and `imageAlt` once connected to your backend API.
 */
export default function HeroBanner({
  badge = "CPI Polytechnic • Dept. of CST",
  title = "Learn. Build.",
  highlight = "Connect. Innovate.",
  description = "The official ICT Club & Student Learning Hub of CPI Polytechnic. Master practical software engineering, hardware prototyping, and competitive programming alongside peers and industry mentors.",
  imageSrc = "/images/hero-banner.jpg",
  imageAlt = "CPI ICT Hub students collaborating on software and robotics projects",
  announcement = "",
}) {
  const isUnoptimizedImage =
    typeof imageSrc === "string" &&
    (imageSrc.startsWith("http://") ||
      imageSrc.startsWith("https://") ||
      imageSrc.startsWith("data:"));

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50/80 via-white to-blue-50/60">
      {announcement && (
        <div className="border-b border-blue-200/70 bg-blue-600 px-4 py-2 text-center text-xs font-semibold text-white">
          {announcement}
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 size-96 rounded-full bg-blue-100/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 size-80 rounded-full bg-cyan-100/40 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-24">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-blue-800 uppercase">
            <span className="size-2 rounded-full bg-blue-600" aria-hidden="true" />
            <span>{badge}</span>
          </div>

          <h1 className="mt-6 text-3xl leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem]">
            {title}
            {highlight && (
              <span className="block text-blue-600">{highlight}</span>
            )}
          </h1>

          <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg">
            {description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
            <Link
              href="/course"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-11 w-full justify-center rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 sm:w-auto"
              )}
            >
              <span>Explore Courses</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 w-full justify-center rounded-lg border-slate-200 bg-white px-6 text-sm font-semibold text-slate-900 shadow-2xs hover:bg-slate-50 sm:w-auto"
              )}
            >
              Join the Club
            </Link>
          </div>
        </div>

        <div className="w-full">
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-xl shadow-blue-950/5 backdrop-blur-xs">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100">
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 50vw"
                unoptimized={isUnoptimizedImage}
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
