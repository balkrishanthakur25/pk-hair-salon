import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { GALLERY_CATEGORIES } from '../../data/gallery';

export default function GalleryPage() {
  const { gallery } = useSalon();
  const [category, setCategory] = useState('All');
  const [lightbox, setLightbox] = useState(null);

  const items = category === 'All' ? gallery : gallery.filter((g) => g.category === category);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Salon Gallery</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === cat ? 'bg-[#131519] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(item)}
            className="group relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm"
          >
            <img src={item.image} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3.5">
              <span className="text-[10px] font-semibold text-indigo-300 uppercase">{item.category}</span>
              <p className="text-xs font-semibold text-white">{item.title}</p>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setLightbox(null)}>
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setLightbox(null)} className="absolute top-3 right-3 z-10 rounded-full bg-black/70 p-2 text-white">
              <X size={18} />
            </button>
            <img src={lightbox.image} alt={lightbox.title} className="max-h-[75vh] w-full object-contain bg-black" />
            <div className="p-4">
              <span className="text-xs font-semibold text-[#6366F1] uppercase">{lightbox.category}</span>
              <h3 className="text-base font-bold text-slate-900">{lightbox.title}</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
