import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export default function CtaBanner({
  title = "Ready to build your tech future at CPI?",
  description = "Join 450+ polytechnic students learning modern development, competing in hackathons, and shipping real projects.",
  buttonLabel = "Become a Member",
}) {
  return (
    <section aria-labelledby="cta-banner-heading" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-600 to-blue-500 px-5 py-8 shadow-xl shadow-blue-600/15 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center md:gap-10">
            <div className="max-w-xl">
              <h2
                id="cta-banner-heading"
                className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[2rem]"
              >
                {title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-base">
                {description}
              </p>
            </div>

            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "h-11 w-full shrink-0 justify-center rounded-lg bg-white px-6 text-sm font-semibold text-slate-900 shadow-sm hover:bg-blue-50 md:w-auto"
              )}
            >
              <span>{buttonLabel}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
