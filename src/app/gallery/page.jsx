import { Suspense } from "react";
import { io } from "next/cache";
import GalleryCatalog from "@/components/GalleryCatalog";
import { getGalleryData } from "@/lib/action/course";

export const metadata = {
  title: "Gallery | CPI ICT Hub",
  description:
    "Capturing innovation, teamwork, and tech milestones from CPI ICT Hub hackathons, workshops, and exhibitions.",
};

async function GalleryCatalogLoader() {
  await io();
  const data = await getGalleryData();
  const items = (Array.isArray(data) ? data : []).map((item) => ({
    ...item,
    id: String(item?._id ?? item?.id ?? ""),
  }));

  return <GalleryCatalog items={items} />;
}

export default function GalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500 sm:px-6 lg:px-8">
          Loading gallery...
        </div>
      }
    >
      <GalleryCatalogLoader />
    </Suspense>
  );
}
