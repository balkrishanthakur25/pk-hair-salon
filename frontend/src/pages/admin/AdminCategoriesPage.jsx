import React, { useState } from 'react';
import { Plus, Trash2, Edit2, FolderKanban, CheckCircle2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import Modal from '../../components/common/Modal';

export default function AdminCategoriesPage() {
  const { categories, setCategories } = useSalon();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({ id: '', name: '', image: '/images/services/haircut.png', active: true });

  const handleSave = (e) => {
    e.preventDefault();
    if (form.id) {
      setCategories((prev) => prev.map((c) => (c.id === form.id ? form : c)));
    } else {
      setCategories((prev) => [...prev, { ...form, id: form.name.toLowerCase().replace(/\s+/g, '-') }]);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8]">
            <FolderKanban size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Category Management</h1>
            <p className="mt-0.5 text-xs text-slate-500">Organize grooming service categories uniformly.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({ id: '', name: '', image: '/images/services/haircut.png', active: true });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-95"
        >
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const isSelected = selectedId === cat.id;
          return (
            <div
              key={cat.id}
              onClick={() => setSelectedId(isSelected ? null : cat.id)}
              className={`pk-card-hover flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 shadow-sm ${
                isSelected
                  ? 'border-blue-500 bg-[#EFF6FF]/60 ring-1 ring-blue-500/30'
                  : 'border-blue-100 bg-white'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-14 w-14 shrink-0 rounded-xl border border-blue-100 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{cat.name}</p>
                  <span
                    className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      cat.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                    }`}
                  >
                    <CheckCircle2 size={11} />
                    {cat.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Edit ${cat.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setForm(cat);
                    setModalOpen(true);
                  }}
                  className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 text-[#1D4ED8] transition hover:border-blue-300 hover:bg-blue-50"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${cat.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                  }}
                  className="rounded-xl border border-red-100 bg-red-50 p-2 text-red-600 transition hover:border-red-300 hover:bg-red-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSave} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
          />
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="accent-[#2563EB]"
            />
            Active
          </label>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] py-2.5 text-sm font-semibold text-white"
          >
            Save Category
          </button>
        </form>
      </Modal>
    </div>
  );
}
