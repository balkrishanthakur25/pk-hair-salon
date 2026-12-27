import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function AdminReportsPage() {
  const { bookings, services, staff } = useSalon();
  const [range, setRange] = useState('Monthly');

  const paidRevenue = bookings.filter((b) => b.paymentStatus === 'Paid').reduce((s, b) => s + Number(b.price), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Reports &amp; Analytics</h1>
          <p className="mt-0.5 text-xs text-slate-500">Revenue, booking trends, and staff performance.</p>
        </div>
        <select value={range} onChange={(e) => setRange(e.target.value)} className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2 text-xs font-semibold text-slate-800">
          <option>Daily</option>
          <option>Weekly</option>
          <option>Monthly</option>
          <option>Yearly</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#163a7a]">
            <BarChart3 size={18} className="text-[#6366F1]" /> {range} Revenue Summary
          </h2>
          <p className="mt-4 text-3xl font-bold text-[#6366F1]">₹{paidRevenue.toLocaleString('en-IN')}</p>
          <p className="mt-1 text-xs text-slate-500">Total Bookings: {bookings.length} • Completed: {bookings.filter((b) => b.status === 'Completed').length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#163a7a]">Staff Performance</h2>
          <div className="mt-4 space-y-3">
            {staff.map((m) => (
              <div key={m.id} className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{m.name}</span>
                <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                  {bookings.filter((b) => b.staffId === m.id).length} bookings
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-[#163a7a]">Popular Services Breakdown</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s) => (
            <div key={s.id} className="rounded-xl border border-slate-200 bg-[#F8F9FB] p-4">
              <p className="text-sm font-bold text-slate-900">{s.name}</p>
              <p className="mt-1 text-xs font-semibold text-[#6366F1]">₹{s.price} • {s.duration} mins</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
