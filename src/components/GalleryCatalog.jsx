"use client";

import React, { useState } from "react";

export default function GalleryCatalog({ items = [] }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = [
    "All",
    ...Array.from(
      new Set(items.map((item) => item.category).filter(Boolean))
    ),
  ];

  const filteredItems =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-white px-4 py-14 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header Section */}
        <div className="mb-10 text-center">
          <span className="mb-3 inline-block rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1 text-xs font-semibold tracking-wider text-blue-600 uppercase">
            ICT Club Moments
          </span>
          <h1 className="mb-3 text-3xl font-bold text-slate-900 sm:text-4xl">
            Event &amp; Activity Gallery
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-slate-600 sm:text-base">
            Capturing innovation, teamwork, and tech milestones from our
            hackathons, workshops, and club exhibitions.
          </p>
        </div>

        {/* Category Filter Buttons */}
        <div className="mb-10 flex flex-wrap justify-center gap-2 sm:gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                activeCategory === category
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 px-6 py-12 text-center text-sm text-slate-500">
            No gallery photos found.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, index) => {
              const photoSrc = item.imageUrl || item.imageSrc || "";
              const itemKey = String(item.id || item._id || `gallery-${index}`);

              return (
                <div
                  key={itemKey}
                  onClick={() => setSelectedImage(item)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:border-blue-300 hover:shadow-xl"
                >
                  {/* Image Container */}
                  <div className="relative h-60 overflow-hidden bg-slate-100">
                    {photoSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photoSrc}
                        alt={item.title || "Gallery photo"}
                        className="h-full w-full transform object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : null}
                    {item.category && (
                      <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-blue-600 shadow-sm backdrop-blur-md">
                        {item.category}
                      </span>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h2 className="mb-2 text-xl font-semibold text-slate-900 transition-colors group-hover:text-blue-600">
                        {item.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Preview Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="relative">
              {(selectedImage.imageUrl || selectedImage.imageSrc) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selectedImage.imageUrl || selectedImage.imageSrc}
                  alt={selectedImage.title || "Gallery preview"}
                  className="max-h-[55vh] w-full object-cover sm:max-h-[70vh]"
                />
              )}
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition-colors hover:bg-white sm:top-4 sm:right-4"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <div className="p-4 sm:p-6">
              {selectedImage.category && (
                <span className="text-xs font-semibold tracking-wider text-blue-600 uppercase">
                  {selectedImage.category}
                </span>
              )}
              <h3 className="mt-1 mb-2 text-xl font-bold text-slate-900 sm:text-2xl">
                {selectedImage.title}
              </h3>
              <p className="text-sm text-slate-600 sm:text-base">
                {selectedImage.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
