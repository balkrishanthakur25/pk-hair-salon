import React, { useState } from 'react';
import { Plus, Edit2, Upload, Trash2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import Modal from '../../components/common/Modal';

const DEFAULT_STAFF_FORM = {
  id: '',
  name: '',
  position: '',
  specialization: '',
  workingHours: '9:00 AM – 9:00 PM',
  image: '/images/staff/stylist-1.png',
  photoZoom: 1,
  photoX: 0,
  photoY: 0,
  active: true,
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};

export default function AdminStaffPage() {
  const { staff, setStaff } = useSalon();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(DEFAULT_STAFF_FORM);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        image: String(reader.result || prev.image),
        photoZoom: 1,
        photoX: 0,
        photoY: 0,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleaned = {
      ...form,
      name: String(form.name || '').trim().toUpperCase(),
    };
    if (cleaned.id) {
      setStaff((prev) => prev.map((m) => (m.id === cleaned.id ? cleaned : m)));
    } else {
      setStaff((prev) => [...prev, { ...cleaned, id: `stf-${Date.now()}`, experience: 'Professional Barber' }]);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-blue-200/90 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Staff Management</h1>
          <p className="mt-0.5 text-xs text-slate-500">Manage barbers, upload &amp; fix photos, working hours, and active status.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(DEFAULT_STAFF_FORM);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 active:scale-95"
        >
          <Plus size={16} /> Add Staff
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {staff.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-blue-200 bg-slate-100">
                <img
                  src={m.image}
                  alt={m.name}
                  style={{
                    transform: `translate(${m.photoX || 0}%, ${m.photoY || 0}%) scale(${m.photoZoom || 1})`,
                  }}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-slate-900">{m.name}</p>
                <p className="text-xs font-medium text-[#2563EB]">{m.position}</p>
                <span className={`text-[11px] font-semibold ${m.active ? 'text-emerald-600' : 'text-red-500'}`}>
                  {m.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setForm({ ...DEFAULT_STAFF_FORM, ...m });
                    setModalOpen(true);
                  }}
                  className="rounded-xl border border-blue-200 bg-blue-50 p-2 text-[#1D4ED8] transition hover:bg-blue-100"
                  title="Edit Staff Member"
                >
                  <Edit2 size={14} />
                </button>
                {staff.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setStaff((prev) => prev.filter((item) => item.id !== m.id))}
                    className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                    title="Delete Staff"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-600">{m.specialization}</p>
            <p className="mt-2 text-xs font-semibold text-slate-800">Hours: {m.workingHours}</p>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Staff Member' : 'Add Staff Member'}>
        <form onSubmit={handleSave} className="space-y-4">
          {/* Staff Photo Upload + Live Fix Zoom & Position */}
          <div className="rounded-2xl border border-blue-100 bg-[#F8FAFC] p-3.5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#D4AF37] bg-white shadow-xs">
                <img
                  src={form.image}
                  alt="Staff preview"
                  style={{
                    transform: `translate(${form.photoX || 0}%, ${form.photoY || 0}%) scale(${form.photoZoom || 1})`,
                  }}
                  className="h-full w-full object-cover object-top transition-transform duration-150"
                />
              </div>
              <div className="flex-1 space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] px-3.5 py-2 text-xs font-bold text-white shadow-xs">
                  <Upload size={13} /> Upload Staff Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700">Fix Photo Zoom &amp; Position</span>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, photoZoom: 1, photoX: 0, photoY: 0 }))}
                    className="text-[10px] font-bold text-[#2563EB] hover:underline"
                  >
                    Reset Fit
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <label className="text-[10px] font-semibold text-slate-600">
                Zoom ({Number(form.photoZoom || 1).toFixed(2)}x)
                <input
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  value={form.photoZoom || 1}
                  onChange={(e) => setForm((p) => ({ ...p, photoZoom: Number(e.target.value) }))}
                  className="mt-1 w-full accent-[#2563EB]"
                />
              </label>
              <label className="text-[10px] font-semibold text-slate-600">
                Left / Right ({form.photoX || 0}%)
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="1"
                  value={form.photoX || 0}
                  onChange={(e) => setForm((p) => ({ ...p, photoX: Number(e.target.value) }))}
                  className="mt-1 w-full accent-[#2563EB]"
                />
              </label>
              <label className="text-[10px] font-semibold text-slate-600">
                Up / Down ({form.photoY || 0}%)
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="1"
                  value={form.photoY || 0}
                  onChange={(e) => setForm((p) => ({ ...p, photoY: Number(e.target.value) }))}
                  className="mt-1 w-full accent-[#2563EB]"
                />
              </label>
            </div>
          </div>

          <input
            type="text"
            required
            placeholder="FULL NAME"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })}
            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm uppercase text-slate-900"
          />
          <input
            type="text"
            required
            placeholder="Role / Position"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900"
          />
          <input
            type="text"
            required
            placeholder="Specialization"
            value={form.specialization}
            onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900"
          />
          <input
            type="text"
            required
            placeholder="Working Hours"
            value={form.workingHours}
            onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900"
          />
          <label className="flex items-center gap-2 text-xs text-slate-600">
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
            className="w-full rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] py-2.5 text-sm font-bold text-white shadow-sm"
          >
            Save Staff
          </button>
        </form>
      </Modal>
    </div>
  );
}
