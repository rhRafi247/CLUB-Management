import HeroBanner from "@/components/HeroBanner";
import StatsSection from "@/components/StatsSection";
import FeaturedCourses from "@/components/FeaturedCourses";
import ProjectShowcase from "@/components/ProjectShowcase";
import CtaBanner from "@/components/CtaBanner";

export default function Home() {
  return (
    <div>
      <HeroBanner />
      <StatsSection />
      <FeaturedCourses />
      <ProjectShowcase />
      <CtaBanner />
    </div>
  );
}
