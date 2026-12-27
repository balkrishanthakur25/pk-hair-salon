import React, { useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import Modal from '../../components/common/Modal';

export default function AdminCategoriesPage() {
  const { categories, setCategories } = useSalon();
  const [modalOpen, setModalOpen] = useState(false);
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Category Management</h1>
          <p className="mt-0.5 text-xs text-slate-500">Organize grooming service categories.</p>
        </div>
        <button type="button" onClick={() => { setForm({ id: '', name: '', image: '/images/services/haircut.png', active: true }); setModalOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-[#131519] px-4 py-2.5 text-xs font-semibold text-white">
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <img src={cat.image} alt={cat.name} className="h-12 w-12 rounded-xl object-cover" />
              <div>
                <p className="font-bold text-slate-900">{cat.name}</p>
                <span className={`text-xs font-semibold ${cat.active ? 'text-emerald-600' : 'text-red-500'}`}>{cat.active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setForm(cat); setModalOpen(true); }} className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-[#6366F1]"><Edit2 size={14} /></button>
              <button type="button" onClick={() => setCategories((prev) => prev.filter((c) => c.id !== cat.id))} className="rounded-lg border border-slate-200 bg-red-50 p-1.5 text-red-600"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSave} className="space-y-4">
          <input type="text" required placeholder="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#6366F1]" />
            Active
          </label>
          <button type="submit" className="w-full rounded-xl bg-[#131519] py-2.5 text-sm font-semibold text-white">Save Category</button>
        </form>
      </Modal>
    </div>
  );
}
