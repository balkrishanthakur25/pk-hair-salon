import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Scissors, Clock, Upload } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import Modal from '../../components/common/Modal';

export default function AdminServicesPage() {
  const { services, setServices, categories } = useSalon();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: '',
    name: '',
    categoryId: 'haircut',
    price: 299,
    duration: 45,
    description: '',
    image: '/images/services/haircut.png',
    active: true,
  });

  const openAdd = () => {
    setForm({
      id: '',
      name: '',
      categoryId: categories[0]?.id || 'haircut',
      price: 299,
      duration: 45,
      description: '',
      image: '/images/services/haircut.png',
      active: true,
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || prev.image) }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const catName = categories.find((c) => c.id === form.categoryId)?.name || 'Haircut';
    if (form.id) {
      setServices((prev) => prev.map((s) => (s.id === form.id ? { ...form, category: catName } : s)));
    } else {
      setServices((prev) => [{ ...form, id: `svc-${Date.now()}`, category: catName }, ...prev]);
    }
    setModalOpen(false);
  };

  const toggleActive = (id) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-blue-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:border-[#2563EB]/60 hover:shadow-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#07152E] to-[#2563EB] text-white shadow-xs">
            <Scissors size={18} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Service Management</h1>
            <p className="mt-0.5 text-xs text-slate-500">Add, edit, price, and activate/deactivate salon services ({services.length} total).</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
        >
          <Plus size={16} /> Add Service
        </button>
      </div>

      {/* Responsive Grid Cards with Crisp Visible Borders & Hover Animations */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((r) => (
          <div
            key={r.id}
            className="group flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-lg"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={r.image}
                    alt={r.name}
                    className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900">{r.name}</h3>
                    <span className="text-[11px] font-medium text-slate-500">{r.category}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(r.id)}
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition hover:scale-105 ${
                    r.active
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-red-200 bg-red-50 text-red-600'
                  }`}
                >
                  {r.active ? 'Active' : 'Inactive'}
                </button>
              </div>

              {r.description && (
                <p className="mt-2.5 line-clamp-2 text-xs text-slate-500">{r.description}</p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3">
              <div className="flex items-center gap-3">
                <span className="text-base font-extrabold text-[#1D4ED8]">₹{r.price}</span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  <Clock size={11} /> {r.duration}m
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm(r);
                    setModalOpen(true);
                  }}
                  className="rounded-xl border border-blue-200 bg-blue-50 p-2 text-[#1D4ED8] transition hover:scale-105 hover:bg-blue-100 active:scale-95"
                  title="Edit Service"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setServices((prev) => prev.filter((s) => s.id !== r.id))}
                  className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 transition hover:scale-105 hover:bg-red-100 active:scale-95"
                  title="Delete Service"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Service' : 'Add Service'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-[#F8FAFC] p-3">
            <img
              src={form.image}
              alt="Service preview"
              className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] px-3.5 py-2 text-xs font-bold text-white shadow-xs">
              <Upload size={13} /> Upload Service Photo
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
          <input
            type="text"
            required
            placeholder="Service Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              required
              placeholder="Price ₹"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            <input
              type="number"
              required
              placeholder="Duration (mins)"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="accent-[#2563EB]"
            />
            Active on Customer Website
          </label>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 active:scale-95"
          >
            Save Service
          </button>
        </form>
      </Modal>
    </div>
  );
}
