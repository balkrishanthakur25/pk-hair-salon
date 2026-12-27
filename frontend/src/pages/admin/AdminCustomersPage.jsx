import React, { useState } from 'react';
import { Edit2, Eye, Trash2 } from 'lucide-react';
import { useSalon, generateAvatarFromName } from '../../context/SalonContext';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function AdminCustomersPage() {
  const { customers, setCustomers, bookings, clearAllRecords } = useSalon();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveEdit = (e) => {
    e.preventDefault();
    setCustomers((prev) => prev.map((c) => (c.id === editing.id ? editing : c)));
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Customer Logins &amp; Profiles</h1>
            <p className="mt-0.5 text-xs text-slate-500">All customer logins, phone numbers, and booking history ({customers.length} total).</p>
          </div>
          {customers.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
            >
              <Trash2 size={14} /> Clear All
            </button>
          )}
        </div>
        <div className="mt-4">
          <SearchFilterBar search={search} onSearchChange={setSearch} placeholder="Search by name, phone, email..." />
        </div>
      </div>

      {/* Mobile Customer Login Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500 shadow-sm">
            No customer logins yet.
          </div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={r.avatar || generateAvatarFromName(r.name)}
                    alt={r.name}
                    className="h-10 w-10 shrink-0 rounded-full border border-blue-200 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{r.name}</p>
                    <p className="text-xs font-medium text-[#2563EB]">{r.phone}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-[#4F46E5]">
                  {r.loginCount || 1} login{(r.loginCount || 1) > 1 ? 's' : ''}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                <span>Last Login: {r.lastLoginAt || '—'}</span>
                <span>Bookings: <strong className="text-slate-900">{r.visits || 0}</strong></span>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(r)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700"
                >
                  <Eye size={14} /> View History
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({ ...r })}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#6366F1]"
                >
                  <Edit2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block">
        <DataTable
        columns={[
          {
            key: 'name',
            label: 'Customer',
            render: (r) => (
              <div className="flex items-center gap-2.5">
                <img
                  src={r.avatar || generateAvatarFromName(r.name)}
                  alt={r.name}
                  className="h-8 w-8 rounded-full border border-blue-200 object-cover"
                />
                <span className="font-semibold text-slate-900">{r.name}</span>
              </div>
            ),
          },
          { key: 'phone', label: 'Phone' },
          { key: 'lastLoginAt', label: 'Last Login', render: (r) => <span className="text-xs text-slate-600">{r.lastLoginAt || '—'}</span> },
          { key: 'loginCount', label: 'Logins', render: (r) => <span>{r.loginCount || 1}</span> },
          { key: 'visits', label: 'Bookings' },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelected(r)} className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100">
                  <Eye size={15} />
                </button>
                <button type="button" onClick={() => setEditing({ ...r })} className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-[#6366F1] hover:bg-indigo-50">
                  <Edit2 size={15} />
                </button>
              </div>
            ),
          },
        ]}
        data={filtered}
      />
      </div>

      <Modal isOpen={Boolean(selected)} onClose={() => setSelected(null)} title="Customer Profile">
        {selected && (
          <div className="space-y-3 text-sm text-slate-700">
            <p><strong className="text-slate-900">Name:</strong> {selected.name}</p>
            <p><strong className="text-slate-900">Phone:</strong> {selected.phone}</p>
            <p><strong className="text-slate-900">Email:</strong> {selected.email}</p>
            <p className="pt-2 font-bold text-[#6366F1]">Booking History ({bookings.filter((b) => b.customerPhone === selected.phone).length})</p>
            {bookings.filter((b) => b.customerPhone === selected.phone).map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-200 bg-[#F8F9FB] p-3 text-xs text-slate-700">
                {b.id} • {b.serviceName} ({b.date}) — <strong>{b.status}</strong>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Customer">
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <input type="text" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
            <input type="tel" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
            <input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
            <button type="submit" className="w-full rounded-xl bg-[#131519] py-2.5 text-sm font-semibold text-white">Save Changes</button>
          </form>
        )}
      </Modal>
      <ConfirmDialog
        isOpen={confirmClearAll}
        onClose={() => setConfirmClearAll(false)}
        onConfirm={clearAllRecords}
        title="Clear All Customers & Bookings"
        message="Kya aap sabhi Customer Logins aur Bookings ko delete karna chahte hain?"
        doubleConfirm
        danger
      />
    </div>
  );
}
