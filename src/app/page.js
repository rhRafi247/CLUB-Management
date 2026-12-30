import { Suspense } from "react";
import { io } from "next/cache";
import HeroBanner from "@/components/HeroBanner";
import StatsSection from "@/components/StatsSection";
import FeaturedCourses from "@/components/FeaturedCourses";
import ProjectShowcase from "@/components/ProjectShowcase";
import CtaBanner from "@/components/CtaBanner";
import { getData, getProjectsData } from "@/lib/action/course";
import { getSiteSettings } from "@/lib/site-settings";

async function HomeHeroLoader() {
  const settings = await getSiteSettings();
  return (
    <HeroBanner
      badge={settings.heroBadge}
      title={settings.heroTitle}
      highlight={settings.heroHighlight}
      description={settings.heroDescription}
      imageSrc={settings.heroImageSrc}
      imageAlt={settings.heroImageAlt}
      announcement={settings.showAnnouncement ? settings.announcementText : ""}
    />
  );
}

async function FeaturedCoursesLoader() {
  await io();
  let courses;
  try {
    const data = await getData({ throwOnError: true });
    courses = data.slice(0, 4);
  } catch {
    courses = undefined;
  }
  return <FeaturedCourses courses={courses} />;
}

async function ProjectShowcaseLoader() {
  await io();
  let projects;
  try {
    const data = await getProjectsData({ throwOnError: true });
    projects = data.slice(0, 3);
  } catch {
    projects = undefined;
  }
  return <ProjectShowcase projects={projects} />;
}

async function HomeCtaLoader() {
  const settings = await getSiteSettings();
  return (
    <CtaBanner
      title={settings.ctaTitle}
      description={settings.ctaDescription}
      buttonLabel={settings.ctaButtonLabel}
    />
  );
}

export default function Home() {
  return (
    <div>
      <main>
        <Suspense fallback={<HeroBanner />}>
          <HomeHeroLoader />
        </Suspense>
        <Suspense>
          <StatsSection />
        </Suspense>
        <Suspense fallback={<FeaturedCourses />}>
          <FeaturedCoursesLoader />
        </Suspense>
        <Suspense fallback={<ProjectShowcase />}>
          <ProjectShowcaseLoader />
        </Suspense>
        <Suspense fallback={<CtaBanner />}>
          <HomeCtaLoader />
        </Suspense>
      </main>
    </div>
  );
}
