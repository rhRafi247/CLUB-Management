import HeroBanner from "@/components/HeroBanner";
import StatsSection from "@/components/StatsSection";
import FeaturedCourses from "@/components/FeaturedCourses";
import ProjectShowcase from "@/components/ProjectShowcase";
import CtaBanner from "@/components/CtaBanner";
import { Suspense } from "react";

export default function Home() {
  return (
    <div>
      <main>
        <HeroBanner />
        <Suspense>
          <StatsSection />
        </Suspense>
        <FeaturedCourses />
        <ProjectShowcase />
        <CtaBanner />
      </main>
    </div>
  );
}
