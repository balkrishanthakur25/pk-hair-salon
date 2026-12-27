import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Info, CheckCircle2, Clock, UploadCloud, Pencil, Users, Trash2, QrCode,
  Calendar, Scissors, Wallet, Sparkles
} from 'lucide-react';
import { useSalon, generateAvatarFromName } from '../../context/SalonContext';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const STATUS_BADGE = {
  Confirmed: { dot: 'bg-emerald-500', text: 'text-emerald-600', border: 'border-emerald-200 bg-emerald-50', label: 'Approved' },
  Pending: { dot: 'bg-amber-400', text: 'text-amber-600', border: 'border-amber-200 bg-amber-50', label: 'Pending' },
  Completed: { dot: 'bg-indigo-500', text: 'text-indigo-600', border: 'border-indigo-200 bg-indigo-50', label: 'Completed' },
  Cancelled: { dot: 'bg-red-500', text: 'text-red-500', border: 'border-red-200 bg-red-50', label: 'Canceled' },
};

export default function AdminDashboardPage() {
  const { bookings, customers, services, updateBookingStatus, clearAllRecords } = useSalon();
  const [editing, setEditing] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [page, setPage] = useState(1);

  const approvedCount = bookings.filter((b) => b.status === 'Confirmed').length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const todayIso = new Date().toISOString().slice(0, 10);
  const todayBookingsCount = bookings.filter((b) => b.date === todayIso && b.status !== 'Cancelled').length;
  const activeServicesCount = services.filter((s) => s.active).length;
  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + Number(b.price || 0), 0);

  const KPI_CARDS = [
    { label: 'Total Bookings', value: bookings.length, icon: Calendar, color: 'text-[#1D4ED8] bg-blue-50 border-blue-200', to: '/admin/bookings' },
    { label: "Today's Slots", value: todayBookingsCount, icon: Clock, color: 'text-amber-600 bg-amber-50 border-amber-200', to: '/admin/bookings' },
    { label: 'Customer Logins', value: customers.length, icon: Users, color: 'text-indigo-600 bg-indigo-50 border-indigo-200', to: '/admin/customers' },
    { label: 'Active Services', value: activeServicesCount, icon: Scissors, color: 'text-emerald-600 bg-emerald-50 border-emerald-200', to: '/admin/services' },
    { label: 'Total Revenue', value: `₹${totalRevenue}`, icon: Wallet, color: 'text-[#9E7B1C] bg-amber-50/70 border-[#D4AF37]/50', to: '/admin/payments' },
    { label: 'Pending Queue', value: approvedCount + pendingCount, icon: Sparkles, color: 'text-purple-600 bg-purple-50 border-purple-200', to: '/admin/bookings' },
  ];

  const getDuration = (serviceId) => {
    const svc = services.find((s) => s.id === serviceId);
    return svc ? `${svc.duration}min` : '45min';
  };

  const handleExportCsv = () => {
    const headers = ['BookingID,Date,Time,Customer,Staff,Service,Price,Status'];
    const rows = bookings.map((b) =>
      [b.id, b.date, b.time, `"${b.customerName}"`, `"${b.staffName}"`, `"${b.serviceName}"`, b.price, b.status].join(',')
    );
    const blob = new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pk-salon-appointments.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Front Overview KPI Dashboard */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {KPI_CARDS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="group rounded-2xl border-2 border-slate-200 bg-white p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#2563EB] hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl border ${kpi.color} transition group-hover:scale-110`}>
                  <Icon size={15} />
                </span>
                <span className="text-[10px] font-bold text-slate-400 group-hover:text-[#2563EB]">View →</span>
              </div>
              <p className="mt-2.5 text-xl font-extrabold text-slate-900 sm:text-2xl">{kpi.value}</p>
              <p className="text-[11px] font-semibold text-slate-500">{kpi.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions & Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm">
          <Info size={18} className="shrink-0 text-slate-400" />
          <span>You have</span>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
            <CheckCircle2 size={15} /> {approvedCount} approved {approvedCount === 1 ? 'appointment' : 'appointments'}
          </span>
          <span>and</span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
            <Clock size={15} /> {pendingCount} pending {pendingCount === 1 ? 'appointment' : 'appointments'}
          </span>
          <span>for today.</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/60 bg-[#07152E] px-3 py-1.5 text-xs font-bold text-[#F7E29C] shadow-xs transition hover:opacity-90"
          >
            <QrCode size={14} className="text-[#D4AF37]" /> Set Token QR
          </Link>
          <span className="rounded-xl bg-[#EEF2FF] px-3 py-1.5 text-xs font-semibold text-[#4F46E5]">
            Live Queue
          </span>
        </div>
      </div>

      {/* Main Upcoming Appointments Card matching reference */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#6366F1]">
              <Clock size={18} />
            </div>
            <h1 className="text-base font-bold text-[#0f2d6b] sm:text-lg">Upcoming Appointments</h1>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-[#EEF2FF] px-4 py-2 text-xs font-semibold text-[#4F46E5] transition hover:bg-indigo-100"
          >
            <UploadCloud size={15} /> Export
          </button>
        </div>

        {/* Side-by-Side Appointment Cards (with Customer Avatar, matching Customer Logins) */}
        <div className="p-4 sm:p-5">
          {bookings.length === 0 ? (
            <p className="py-5 text-center text-xs text-slate-500">
              No appointments yet. Bookings will appear here one by one.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {bookings.map((b) => {
                const st = STATUS_BADGE[b.status] || STATUS_BADGE.Pending;
                const isAdvance = b.date > todayIso && b.status !== 'Cancelled';
                return (
                  <div
                    key={b.id}
                    className={`rounded-2xl border p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      isAdvance
                        ? 'border-red-300 bg-red-50/50'
                        : 'border-slate-200 bg-[#F8F9FB]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-extrabold ${isAdvance ? 'text-red-600' : 'text-[#1D4ED8]'}`}>
                        Token #{b.tokenNumber} • {b.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          isAdvance ? 'border-red-300 bg-red-100 text-red-700' : `${st.border} ${st.text}`
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isAdvance ? 'bg-red-600' : st.dot}`} />
                        {isAdvance ? 'Tomorrow' : st.label}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={generateAvatarFromName(b.customerName)}
                          alt={b.customerName}
                          className="h-10 w-10 shrink-0 rounded-full border border-blue-200 bg-white object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">{b.customerName}</p>
                          <p className="text-[11px] font-medium text-[#2563EB]">{b.customerPhone}</p>
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-extrabold text-slate-900">₹{b.price}</span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-600">
                      <span className="truncate">{b.serviceName} • {b.staffName}</span>
                      <span className="font-semibold text-slate-800">{b.date}, {b.time}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditing(b)}
                      className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:border-[#2563EB] hover:text-[#1D4ED8]"
                    >
                      <Pencil size={13} /> Edit Status
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination Footer matching reference */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500">
          <span>Showing 1 to {bookings.length} of {bookings.length} appointments</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={`h-7 w-7 rounded-lg text-xs font-semibold transition ${
                  page === n ? 'bg-[#6366F1] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Logins (Live) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#6366F1]">
              <Users size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#163a7a]">Customer Logins ({customers.length})</h2>
              <p className="text-[11px] text-slate-500">Every customer who logged in with a valid phone number appears here</p>
            </div>
          </div>
          {(customers.length > 0 || bookings.length > 0) && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
            >
              <Trash2 size={14} /> Clear All
            </button>
          )}
        </div>
        <div className="p-4 sm:p-5">
          {customers.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500">
              No customer logins yet. Customer logins will appear here automatically.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {customers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8F9FB] p-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={c.avatar || generateAvatarFromName(c.name)}
                      alt={c.name}
                      className="h-10 w-10 shrink-0 rounded-full border border-blue-200 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] font-medium text-[#2563EB]">{c.phone}</p>
                      <p className="text-[10px] text-slate-500">{c.lastLoginAt || 'Active'}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-[#4F46E5]">
                    {c.loginCount || 1} login{(c.loginCount || 1) > 1 ? 's' : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Appointment Status Modal */}
      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} title="Update Appointment Status">
        {editing && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600">
              Booking <strong className="text-slate-900">{editing.id}</strong> — {editing.customerName}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {['Confirmed', 'Pending', 'Completed', 'Cancelled'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    updateBookingStatus(editing.id, status);
                    setEditing(null);
                  }}
                  className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                    editing.status === status
                      ? 'border-[#6366F1] bg-[#6366F1] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        isOpen={confirmClearAll}
        onClose={() => setConfirmClearAll(false)}
        onConfirm={clearAllRecords}
        title="Clear All Records"
        message="Kya aap sabhi Customer Logins, Bookings, aur Notifications ko clear karna chahte hain?"
        doubleConfirm
        danger
      />
    </div>
  );
}
