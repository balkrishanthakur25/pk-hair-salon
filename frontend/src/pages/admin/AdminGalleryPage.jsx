import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { GALLERY_CATEGORIES } from '../../data/gallery';
import Modal from '../../components/common/Modal';

export default function AdminGalleryPage() {
  const { gallery, setGallery } = useSalon();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'Haircuts', image: '/images/hero-salon.png' });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({ ...prev, image: URL.createObjectURL(file) }));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setGallery((prev) => [{ ...form, id: `gal-${Date.now()}` }, ...prev]);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Gallery Management</h1>
          <p className="mt-0.5 text-xs text-slate-500">Upload, preview, and organize salon portfolio photos.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#131519] px-4 py-2.5 text-xs font-semibold text-white">
          <Plus size={16} /> Upload Image
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {gallery.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <img src={item.image} alt={item.title} className="h-44 w-full object-cover" />
            <div className="flex items-center justify-between p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs font-medium text-[#6366F1]">{item.category}</p>
              </div>
              <button type="button" onClick={() => setGallery((prev) => prev.filter((g) => g.id !== item.id))} className="rounded-lg border border-slate-200 bg-red-50 p-1.5 text-red-600">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Upload Gallery Image">
        <form onSubmit={handleAdd} className="space-y-4">
          <input type="text" required placeholder="Image Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900">
            {GALLERY_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-xs text-slate-600" />
          <img src={form.image} alt="Preview" className="h-36 w-full rounded-xl border border-slate-200 object-cover" />
          <button type="submit" className="w-full rounded-xl bg-[#131519] py-2.5 text-sm font-semibold text-white">Add to Gallery</button>
        </form>
      </Modal>
    </div>
  );
}
