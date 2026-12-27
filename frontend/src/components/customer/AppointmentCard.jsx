import React from 'react';
import { Calendar, Clock, Scissors, UserRound, RotateCcw, QrCode } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

const STATUS_STYLES = {
  Confirmed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Pending: 'border-amber-200 bg-amber-50 text-amber-700',
  Completed: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  Cancelled: 'border-red-200 bg-red-50 text-red-600',
};

export default function AppointmentCard({ booking, onView, onCancel, onRebook }) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const isAdvance = booking.date > todayIso && booking.status !== 'Cancelled';

  return (
    <div
      className={`rounded-2xl border-2 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
        isAdvance
          ? 'border-red-300 bg-gradient-to-br from-red-50/80 via-white to-red-50/30'
          : 'border-blue-100 bg-white hover:border-blue-300'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <BrandLogo size="xs" showText={false} />
          <div>
            <span className={`text-xs font-bold ${isAdvance ? 'text-red-600' : 'text-[#1D4ED8]'}`}>
              {booking.id} • TOKEN #{booking.tokenNumber}
            </span>
            <h4 className="mt-0.5 text-sm font-bold text-slate-900 sm:text-base">{booking.serviceName}</h4>
          </div>
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
            isAdvance
              ? 'border-red-300 bg-red-100 text-red-700'
              : STATUS_STYLES[booking.status] || STATUS_STYLES.Pending
          }`}
        >
          {isAdvance ? 'Tomorrow / Advance' : booking.status}
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-3">
        <div className="flex items-center gap-1.5">
          <UserRound size={14} className={isAdvance ? 'text-red-500' : 'text-[#2563EB]'} />
          <span>{booking.staffName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar size={14} className={isAdvance ? 'text-red-500' : 'text-[#2563EB]'} />
          <span className={isAdvance ? 'font-bold text-red-700' : ''}>{booking.date}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={14} className={isAdvance ? 'text-red-500' : 'text-[#2563EB]'} />
          <span className="font-semibold text-slate-800">{booking.time}</span>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3.5">
        <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
          <Scissors size={14} className={isAdvance ? 'text-red-500' : 'text-[#2563EB]'} /> ₹{booking.price}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onView(booking)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#07152E] px-3.5 py-2 text-xs font-bold text-[#F7E29C] shadow-xs transition hover:opacity-90 active:scale-95"
          >
            <QrCode size={13} /> View Token &amp; QR
          </button>
          {(booking.status === 'Pending' || booking.status === 'Confirmed') && onCancel && (
            <button
              type="button"
              onClick={() => onCancel(booking)}
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
            >
              Cancel
            </button>
          )}
          {(booking.status === 'Completed' || booking.status === 'Cancelled') && onRebook && (
            <button
              type="button"
              onClick={() => onRebook(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:-translate-y-0.5 active:scale-95"
            >
              <RotateCcw size={13} /> Book Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
