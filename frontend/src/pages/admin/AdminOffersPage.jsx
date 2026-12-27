import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';

export default function AdminOffersPage() {
  const { offers, setOffers } = useSalon();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', code: '', discountPercent: 15, originalPrice: 500, offerPrice: 425, validFrom: '2026-12-26', validUntil: '2027-03-31', active: true });

  const handleCreate = (e) => {
    e.preventDefault();
    setOffers((prev) => [{ ...form, id: `off-${Date.now()}`, description: 'Special salon promotional offer.', serviceId: 'svc-1' }, ...prev]);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Offers &amp; Coupons</h1>
          <p className="mt-0.5 text-xs text-slate-500">Create promotional discounts and manage coupon validity.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#131519] px-4 py-2.5 text-xs font-semibold text-white">
          <Plus size={16} /> Create Offer
        </button>
      </div>

      <DataTable
        columns={[
          { key: 'title', label: 'Offer Title', render: (r) => <span className="font-semibold text-slate-900">{r.title}</span> },
          { key: 'code', label: 'Coupon Code', render: (r) => <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 font-mono text-xs font-bold text-[#4F46E5]">{r.code}</span> },
          { key: 'discountPercent', label: 'Discount', render: (r) => `${r.discountPercent}%` },
          { key: 'validUntil', label: 'Expiry Date' },
          { key: 'active', label: 'Status', render: (r) => <span className={`font-semibold ${r.active ? 'text-emerald-600' : 'text-red-500'}`}>{r.active ? 'Active' : 'Inactive'}</span> },
          {
            key: 'actions',
            label: 'Delete',
            render: (r) => (
              <button type="button" onClick={() => setOffers((prev) => prev.filter((o) => o.id !== r.id))} className="rounded-lg border border-slate-200 bg-red-50 p-1.5 text-red-600"><Trash2 size={15} /></button>
            ),
          },
        ]}
        data={offers}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Offer">
        <form onSubmit={handleCreate} className="space-y-4">
          <input type="text" required placeholder="Offer Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" required placeholder="Coupon Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
            <input type="number" required placeholder="Discount %" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
            <input type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#131519] py-2.5 text-sm font-semibold text-white">Save Offer</button>
        </form>
      </Modal>
    </div>
  );
}
