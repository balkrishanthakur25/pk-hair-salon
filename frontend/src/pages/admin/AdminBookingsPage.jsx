import React, { useState } from 'react';
import { Check, X, Eye, Plus, Download, Printer, Scissors, CheckCheck, Trash2, ImageDown, Calendar } from 'lucide-react';
import { useSalon, isValidIndianPhone, normalizeIndianPhone } from '../../context/SalonContext';
import { TIME_SLOTS_45_MIN } from '../../data/bookings';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import TokenCard from '../../components/customer/TokenCard';
import { downloadTokenPng, saveTokenToGallery } from '../../utils/tokenDownload';

const STATUS_PILL = {
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Cancelled: 'bg-red-50 text-red-600 border-red-200',
};

export default function AdminBookingsPage() {
  const { bookings, setBookings, services, staff, addBooking, updateBookingStatus, rescheduleBooking, customTokenQr, setPreviewImage } = useSalon();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [resDate, setResDate] = useState('');
  const [resTime, setResTime] = useState(TIME_SLOTS_45_MIN[0]);
  const deleteBooking = (id) => setBookings((prev) => prev.filter((b) => b.id !== id));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [walkInToast, setWalkInToast] = useState('');
  const todayIso = new Date().toISOString().slice(0, 10);
  const [walkIn, setWalkIn] = useState({
    customerName: '',
    customerPhone: '',
    serviceId: services[0]?.id || '',
    staffId: staff[0]?.id || 'stf-1',
    date: todayIso,
    time: TIME_SLOTS_45_MIN[0],
  });
  const [walkInError, setWalkInError] = useState('');

  const handleWalkInSubmit = (e) => {
    e.preventDefault();
    if (!walkIn.customerName.trim() || !isValidIndianPhone(walkIn.customerPhone)) {
      setWalkInError('Enter customer name and valid 10-digit Indian mobile number (starting with 6-9).');
      return;
    }
    const conflict = bookings.find(
      (b) =>
        b.staffId === walkIn.staffId &&
        b.date === walkIn.date &&
        b.time === walkIn.time &&
        b.status !== 'Cancelled'
    );
    if (conflict) {
      setWalkInError(`Slot ${walkIn.time} is already booked for ${conflict.customerName}.`);
      return;
    }
    const svc = services.find((s) => s.id === walkIn.serviceId) || services[0];
    const member = staff.find((m) => m.id === walkIn.staffId) || staff[0];
    const created = addBooking({
      customerName: walkIn.customerName.trim(),
      customerPhone: normalizeIndianPhone(walkIn.customerPhone),
      serviceId: svc.id,
      serviceName: svc.name,
      staffId: member.id,
      staffName: member.name,
      date: walkIn.date,
      time: walkIn.time,
      price: svc.price,
      source: 'Walk-in',
      notes: 'Walk-in counter booking',
    });
    setShowWalkIn(false);
    setWalkInError('');
    setWalkIn((p) => ({ ...p, customerName: '', customerPhone: '' }));
    setWalkInToast(`Walk-in Token #${created.tokenNumber} created for ${created.customerName}!`);
    setTimeout(() => setWalkInToast(''), 4000);
  };

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchSearch =
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.serviceName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Booking Management</h1>
            <p className="mt-0.5 text-xs text-slate-500">Manage pending, confirmed, completed, and cancelled appointments.</p>
          </div>
          <button
            type="button"
            onClick={() => { setWalkInError(''); setShowWalkIn(true); }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 active:scale-95"
          >
            <Plus size={15} /> Walk-in Token
          </button>
        </div>
        {walkInToast && (
          <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
            {walkInToast}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab ? 'bg-[#131519] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <SearchFilterBar search={search} onSearchChange={setSearch} placeholder="Search booking ID, client, service..." />
        </div>
      </div>

      {/* Mobile Booking Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500 shadow-sm">
            No bookings found.
          </div>
        ) : (
          filtered.map((r) => {
            const isAdvance = r.date > todayIso && r.status !== 'Cancelled';
            return (
            <div
              key={r.id}
              className={`rounded-2xl border p-4 shadow-sm ${
                isAdvance ? 'border-red-300 bg-red-50/50' : 'border-slate-200/80 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-extrabold ${isAdvance ? 'text-red-600' : 'text-[#1D4ED8]'}`}>
                  Token #{r.tokenNumber} • {r.id}
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${isAdvance ? 'border-red-300 bg-red-100 text-red-700' : STATUS_PILL[r.status] || STATUS_PILL.Pending}`}>
                  {isAdvance ? 'Tomorrow / Advance' : r.status}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.customerName}</p>
                  <p className="text-xs font-medium text-[#2563EB]">{r.customerPhone}</p>
                </div>
                <span className="text-sm font-extrabold text-slate-900">₹{r.price}</span>
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {r.serviceName} • {r.staffName}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-800">
                {r.date} at {r.time}
              </p>
              <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setSelected(r)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#07152E] py-2 text-xs font-semibold text-[#F7E29C]"
                >
                  <Eye size={14} /> View Token &amp; QR
                </button>
                {r.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(r.id, 'Confirmed')}
                    className="rounded-xl bg-emerald-50 p-2 text-emerald-600"
                    title="Confirm"
                  >
                    <Check size={16} />
                  </button>
                )}
                {(r.status === 'Confirmed' || r.status === 'Pending') && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleTarget(r);
                        setResDate(r.date);
                        setResTime(r.time);
                      }}
                      className="rounded-xl bg-blue-50 p-2 text-blue-600"
                      title="Reschedule Date/Time"
                    >
                      <Calendar size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(r.id, 'In Progress')}
                    className="rounded-xl bg-amber-50 p-2 text-amber-600"
                    title="Start Cutting (In Progress)"
                  >
                    <Scissors size={16} />
                  </button>
                  </>
                )}
                {r.status !== 'Completed' && r.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(r.id, 'Completed')}
                    className="rounded-xl bg-indigo-50 p-2 text-indigo-600"
                    title="Mark Completed"
                  >
                    <CheckCheck size={16} />
                  </button>
                )}
                {(r.status === 'Pending' || r.status === 'Confirmed') && (
                  <button
                    type="button"
                    onClick={() => updateBookingStatus(r.id, 'Cancelled')}
                    className="rounded-xl bg-red-50 p-2 text-red-600"
                    title="Cancel"
                  >
                    <X size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                  title="Delete Booking"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            );
          })
        )}
      </div>

      <div className="hidden md:block">
        <DataTable
        columns={[
          { key: 'id', label: 'Booking ID', render: (r) => <span className="font-semibold text-[#6366F1]">{r.id}</span> },
          { key: 'customerName', label: 'Customer', render: (r) => <span className="font-semibold text-slate-900">{r.customerName}</span> },
          { key: 'serviceName', label: 'Service' },
          { key: 'date', label: 'Date' },
          { key: 'time', label: 'Time' },
          {
            key: 'status',
            label: 'Status',
            render: (r) => {
              const isAdvance = r.date > todayIso && r.status !== 'Cancelled';
              return (
                <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${isAdvance ? 'border-red-300 bg-red-100 text-red-700' : STATUS_PILL[r.status] || STATUS_PILL.Pending}`}>
                  {isAdvance ? 'Tomorrow / Advance' : r.status}
                </span>
              );
            },
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setSelected(r)} className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100" title="View">
                  <Eye size={15} />
                </button>
                {r.status === 'Pending' && (
                  <button type="button" onClick={() => updateBookingStatus(r.id, 'Confirmed')} className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100" title="Confirm">
                    <Check size={15} />
                  </button>
                )}
                {(r.status === 'Confirmed' || r.status === 'Pending') && (
                  <button type="button" onClick={() => updateBookingStatus(r.id, 'In Progress')} className="rounded-lg bg-amber-50 p-1.5 text-amber-600 hover:bg-amber-100" title="Start Cutting">
                    <Scissors size={15} />
                  </button>
                )}
                {r.status !== 'Completed' && r.status !== 'Cancelled' && (
                  <button type="button" onClick={() => updateBookingStatus(r.id, 'Completed')} className="rounded-lg bg-indigo-50 p-1.5 text-indigo-600 hover:bg-indigo-100" title="Complete">
                    <CheckCheck size={15} />
                  </button>
                )}
                {(r.status === 'Pending' || r.status === 'Confirmed') && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleTarget(r);
                        setResDate(r.date);
                        setResTime(r.time);
                      }}
                      className="rounded-lg bg-blue-50 p-1.5 text-blue-600 hover:bg-blue-100"
                      title="Reschedule Date/Time"
                    >
                      <Calendar size={15} />
                    </button>
                    <button type="button" onClick={() => updateBookingStatus(r.id, 'Cancelled')} className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100" title="Cancel">
                      <X size={15} />
                    </button>
                  </>
                )}
                <button type="button" onClick={() => setDeleteTarget(r)} className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600" title="Delete">
                  <Trash2 size={15} />
                </button>
              </div>
            ),
          },
        ]}
        data={filtered}
      />
      </div>

      <Modal isOpen={Boolean(selected)} onClose={() => setSelected(null)} title={`Royal Token #${selected?.tokenNumber || ''}`}>
        {selected && (
          <div className="space-y-4">
            <TokenCard booking={selected} />
            <div className="no-print flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => downloadTokenPng(selected, customTokenQr)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#07152E] py-2.5 text-xs font-semibold text-[#D4AF37] border border-[#D4AF37]/50"
              >
                <Download size={14} /> Download PNG
              </button>
              <button
                type="button"
                onClick={() => saveTokenToGallery(selected, customTokenQr)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] py-2.5 text-xs font-semibold text-white"
              >
                <ImageDown size={14} /> Save to Gallery
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#050505] py-2.5 text-xs font-semibold text-white border border-slate-700"
              >
                <Printer size={14} /> Print Receipt
              </button>
              {selected.paymentScreenshot && (
                <button
                  type="button"
                  onClick={() => setPreviewImage(selected.paymentScreenshot)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white"
                >
                  <Eye size={14} /> View Payment Screenshot
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={showWalkIn} onClose={() => setShowWalkIn(false)} title="Quick Walk-in Token">
        <form onSubmit={handleWalkInSubmit} className="space-y-3.5 text-sm">
          {walkInError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
              {walkInError}
            </p>
          )}
          <input
            type="text"
            placeholder="CUSTOMER NAME"
            value={walkIn.customerName}
            onChange={(e) => setWalkIn({ ...walkIn, customerName: e.target.value.toUpperCase() })}
            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 py-2.5 text-xs uppercase text-slate-900"
          />
          <input
            type="tel"
            maxLength={10}
            placeholder="10-Digit Phone Number"
            value={walkIn.customerPhone}
            onChange={(e) => setWalkIn({ ...walkIn, customerPhone: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 py-2.5 text-xs text-slate-900"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={walkIn.serviceId}
              onChange={(e) => setWalkIn({ ...walkIn, serviceId: e.target.value })}
              className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 py-2.5 text-xs text-slate-900"
            >
              {services.filter((s) => s.active).map((s) => (
                <option key={s.id} value={s.id}>{s.name} (₹{s.price})</option>
              ))}
            </select>
            <select
              value={walkIn.staffId}
              onChange={(e) => setWalkIn({ ...walkIn, staffId: e.target.value })}
              className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 py-2.5 text-xs text-slate-900"
            >
              {staff.filter((m) => m.active).map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="date"
              min={todayIso}
              value={walkIn.date}
              onChange={(e) => setWalkIn({ ...walkIn, date: e.target.value })}
              className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 py-2.5 text-xs text-slate-900"
            />
            <select
              value={walkIn.time}
              onChange={(e) => setWalkIn({ ...walkIn, time: e.target.value })}
              className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 py-2.5 text-xs text-slate-900"
            >
              {TIME_SLOTS_45_MIN.map((slot) => {
                const taken = bookings.some(
                  (b) => b.staffId === walkIn.staffId && b.date === walkIn.date && b.time === slot && b.status !== 'Cancelled'
                );
                return (
                  <option key={slot} value={slot} disabled={taken}>
                    {slot} {taken ? '(Booked)' : ''}
                  </option>
                );
              })}
            </select>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] py-2.5 text-xs font-bold text-white shadow-sm"
          >
            Generate Walk-in Token
          </button>
        </form>
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteBooking(deleteTarget.id)}
        title="Delete Booking"
        message={`Kya aap Token #${deleteTarget?.tokenNumber} (${deleteTarget?.customerName}) ko delete karna chahte hain?`}
        doubleConfirm
        danger
      />

      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={`Reschedule Token #${rescheduleTarget?.tokenNumber || ''}`}
      >
        {rescheduleTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!resDate || !resTime) return;
              rescheduleBooking(rescheduleTarget.id, resDate, resTime);
              setRescheduleTarget(null);
            }}
            className="space-y-4 text-sm"
          >
            <p className="text-xs text-slate-600">
              Move <strong>{rescheduleTarget.customerName}</strong> ({rescheduleTarget.serviceName}) to another date or time slot:
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">New Date</label>
                <input
                  type="date"
                  required
                  value={resDate}
                  onChange={(e) => setResDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 py-2 text-xs font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">New Time Slot</label>
                <select
                  value={resTime}
                  onChange={(e) => setResTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  {TIME_SLOTS_45_MIN.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0F2859] px-5 py-2 text-xs font-bold text-white"
              >
                Save New Date &amp; Time
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
