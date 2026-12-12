import HeroBanner from "@/components/HeroBanner";
import StatsSection from "@/components/StatsSection";
import FeaturedCourses from "@/components/FeaturedCourses";
import ProjectShowcase from "@/components/ProjectShowcase";

export default function Home() {
  return (
    <div>
      <HeroBanner />
      <StatsSection />
      <FeaturedCourses />
      <ProjectShowcase />
    </div>
  );
}
