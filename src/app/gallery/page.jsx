'use client'
import React, { useState } from 'react';

const galleryItems = [
  {
    id: 1,
    title: 'Annual Intra-College Hackathon',
    category: 'Hackathon',
    description: 'Students collaborating overnight to build innovative software solutions and real-world prototypes.',
    imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    title: 'Web Development Bootcamp',
    category: 'Workshop',
    description: 'Hands-on training session covering modern frontend frameworks, responsive design, and Git workflows.',
    imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    title: 'Robotics & IoT Exhibition',
    category: 'Exhibition',
    description: 'Club members showcasing autonomous line-following robots and smart home automation projects.',
    imageUrl: 'https://images.unsplash.com/photo-1561557944-6e7860d1a7eb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    title: 'Cybersecurity & Ethical Hacking Seminar',
    category: 'Seminar',
    description: 'Industry experts sharing insights on network defense, data privacy, and career paths in infosec.',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    title: 'Competitive Programming Contest',
    category: 'Hackathon',
    description: 'Intense algorithmic problem-solving battle testing logic, speed, and data structure mastery.',
    imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    title: 'AI & Machine Learning Workshop',
    category: 'Workshop',
    description: 'Exploring neural networks, Python libraries, and practical artificial intelligence applications.',
    imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
  },
];

const categories = ['All', 'Hackathon', 'Workshop', 'Seminar', 'Exhibition'];

export default function Gallery() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredItems =
    activeCategory === 'All'
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-white text-slate-900 py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-10">
          <span className="inline-block px-3.5 py-1 text-xs font-semibold tracking-wider text-blue-600 uppercase bg-blue-50 border border-blue-100 rounded-full mb-3">
            ICT Club Moments
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Event & Activity Gallery
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
            Capturing innovation, teamwork, and tech milestones from our hackathons, workshops, and club exhibitions.
          </p>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                activeCategory === category
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedImage(item)}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-blue-300 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col"
            >
              {/* Image Container */}
              <div className="relative h-60 overflow-hidden bg-slate-100">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-blue-600 text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                  {item.category}
                </span>
              </div>

              {/* Card Content */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                    {item.title}
                  </h2>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Preview Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative">
              <img
                src={selectedImage.imageUrl}
                alt={selectedImage.title}
                className="w-full max-h-[70vh] object-cover"
              />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 bg-white/90 hover:bg-white text-slate-900 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                {selectedImage.category}
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1 mb-2">
                {selectedImage.title}
              </h3>
              <p className="text-slate-600 text-sm sm:text-base">
                {selectedImage.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}