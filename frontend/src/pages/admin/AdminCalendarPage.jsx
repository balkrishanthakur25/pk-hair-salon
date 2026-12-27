import React, { useState } from 'react';
import { CalendarDays, Clock } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { TIME_SLOTS_9_TO_9 } from '../../data/bookings';

export default function AdminCalendarPage() {
  const { bookings, staff } = useSalon();
  const [view, setView] = useState('Daily');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Calendar &amp; Schedule</h1>
          <p className="mt-0.5 text-xs text-slate-500">9:00 AM to 9:00 PM salon schedule &amp; staff availability.</p>
        </div>
        <div className="flex gap-2">
          {['Daily', 'Weekly', 'Monthly'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                view === mode ? 'bg-[#131519] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarDays size={18} className="text-[#6366F1]" /> {view} Time Slots
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {TIME_SLOTS_9_TO_9.slice(0, 16).map((slot) => {
              const booked = bookings.find((b) => b.time === slot && b.status !== 'Cancelled');
              return (
                <div
                  key={slot}
                  className={`rounded-xl border p-3 text-xs ${
                    booked
                      ? 'border-indigo-200 bg-[#EEF2FF] text-[#4F46E5]'
                      : 'border-slate-200 bg-[#F8F9FB] text-slate-600'
                  }`}
                >
                  <p className="font-bold text-slate-900">{slot}</p>
                  <p className="mt-1 truncate">{booked ? booked.customerName : 'Available'}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Clock size={18} className="text-[#6366F1]" /> Staff Availability
          </h2>
          <div className="mt-4 space-y-3">
            {staff.map((m) => (
              <div key={m.id} className="rounded-xl border border-slate-200 bg-[#F8F9FB] p-3.5">
                <p className="text-sm font-bold text-slate-900">{m.name}</p>
                <p className="text-xs font-medium text-[#6366F1]">{m.workingHours}</p>
                <p className="mt-1 text-[11px] text-slate-500">{m.availableDays.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
