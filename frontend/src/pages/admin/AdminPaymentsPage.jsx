import React, { useMemo, useState } from 'react';
import { Calendar, Eye, IndianRupee, Receipt, Wallet } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import DataTable from '../../components/common/DataTable';
import SearchFilterBar from '../../components/common/SearchFilterBar';

function formatReadableDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    weekday: 'short',
  });
}

export default function AdminPaymentsPage() {
  const { bookings, dailyPayments, setPreviewImage } = useSalon();
  const [search, setSearch] = useState('');
  const [method, setMethod] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);

  // Merge persisted dailyPayments with live bookings so date-wise totals are always complete & saved
  const dailySummaryList = useMemo(() => {
    const map = { ...dailyPayments };

    // Ensure any live booking date not yet recorded in dailyPayments is represented accurately
    const liveByDate = {};
    bookings.forEach((b) => {
      if (b.status === 'Cancelled' || !b.date) return;
      if (!liveByDate[b.date]) {
        liveByDate[b.date] = {
          date: b.date,
          count: 0,
          advanceCollected: 0,
          totalAmount: 0,
          upiCount: 0,
          cashCount: 0,
          onlineCount: 0,
        };
      }
      const m = String(b.paymentMethod || 'Cash').toLowerCase();
      liveByDate[b.date].count += 1;
      liveByDate[b.date].advanceCollected += Number(b.advancePaid || 0);
      liveByDate[b.date].totalAmount += Number(b.price || 0);
      if (m.includes('upi')) liveByDate[b.date].upiCount += 1;
      else if (m.includes('online')) liveByDate[b.date].onlineCount += 1;
      else liveByDate[b.date].cashCount += 1;
    });

    Object.entries(liveByDate).forEach(([dateKey, liveRow]) => {
      const saved = map[dateKey];
      if (!saved) {
        map[dateKey] = liveRow;
      } else {
        map[dateKey] = {
          ...saved,
          count: Math.max(saved.count || 0, liveRow.count),
          advanceCollected: Math.max(saved.advanceCollected || 0, liveRow.advanceCollected),
          totalAmount: Math.max(saved.totalAmount || 0, liveRow.totalAmount),
          upiCount: Math.max(saved.upiCount || 0, liveRow.upiCount),
          cashCount: Math.max(saved.cashCount || 0, liveRow.cashCount),
          onlineCount: Math.max(saved.onlineCount || 0, liveRow.onlineCount),
        };
      }
    });

    return Object.values(map).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [dailyPayments, bookings]);

  const todayStats = dailySummaryList.find((d) => d.date === todayIso) || {
    count: 0,
    advanceCollected: 0,
    totalAmount: 0,
  };
  const overallTotals = dailySummaryList.reduce(
    (acc, d) => ({
      count: acc.count + (d.count || 0),
      advance: acc.advance + (d.advanceCollected || 0),
      amount: acc.amount + (d.totalAmount || 0),
    }),
    { count: 0, advance: 0, amount: 0 }
  );

  const filtered = bookings.filter((b) => {
    const matchMethod = method === 'All' || b.paymentMethod === method;
    const matchDate = !selectedDate || b.date === selectedDate;
    const matchSearch =
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase());
    return matchMethod && matchDate && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Payment Management &amp; Daily Ledger</h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Date-wise saved payment counts, ₹20 advance collections, and Cash / UPI / Online records in INR (₹).
        </p>

        {/* Daily & Overall Summary Cards */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
              <Calendar size={15} /> Today ({todayIso})
            </div>
            <p className="mt-1.5 text-xl font-extrabold text-[#0f2d6b]">₹{todayStats.totalAmount}</p>
            <p className="text-[11px] text-slate-500">
              {todayStats.count} payments • ₹{todayStats.advanceCollected} advance
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <IndianRupee size={15} /> Total Advance Saved
            </div>
            <p className="mt-1.5 text-xl font-extrabold text-emerald-800">₹{overallTotals.advance}</p>
            <p className="text-[11px] text-emerald-700/80">₹20 advance verified records</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
              <Wallet size={15} /> Total Revenue Saved
            </div>
            <p className="mt-1.5 text-xl font-extrabold text-amber-900">₹{overallTotals.amount}</p>
            <p className="text-[11px] text-amber-700/80">{overallTotals.count} total payments</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Receipt size={15} /> Saved Days
            </div>
            <p className="mt-1.5 text-xl font-extrabold text-slate-900">{dailySummaryList.length}</p>
            <p className="text-[11px] text-slate-500">Date-wise persisted history</p>
          </div>
        </div>
      </div>

      {/* Date-Wise Daily Payment Count Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#163a7a]">Date-Wise Daily Payment Summary</h2>
            <p className="text-xs text-slate-500">
              Click any date below to filter transactions for that day.
            </p>
          </div>
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate('')}
              className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100"
            >
              Showing: {selectedDate} (Reset)
            </button>
          )}
        </div>

        {dailySummaryList.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            No daily payments recorded yet. New bookings will automatically save date-wise here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Payments Count</th>
                  <th className="py-2.5 pr-4">Advance Paid</th>
                  <th className="py-2.5 pr-4">Total Amount</th>
                  <th className="py-2.5">Methods</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dailySummaryList.map((day) => {
                  const isSelected = selectedDate === day.date;
                  return (
                    <tr
                      key={day.date}
                      onClick={() => setSelectedDate(isSelected ? '' : day.date)}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 pr-4 font-bold text-slate-900">
                        {formatReadableDate(day.date)}
                        {day.date === todayIso && (
                          <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            Today
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#1D4ED8]">
                        {day.count} {day.count === 1 ? 'payment' : 'payments'}
                      </td>
                      <td className="py-3 pr-4 font-bold text-emerald-700">₹{day.advanceCollected || 0}</td>
                      <td className="py-3 pr-4 font-extrabold text-slate-900">₹{day.totalAmount || 0}</td>
                      <td className="py-3 text-[11px] text-slate-600">
                        UPI: {day.upiCount || 0} • Cash: {day.cashCount || 0} • Online: {day.onlineCount || 0}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detailed Transaction Filter & Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[220px]">
            <SearchFilterBar
              search={search}
              onSearchChange={setSearch}
              placeholder="Search booking ID or customer..."
              filterValue={method}
              onFilterChange={setMethod}
              filterOptions={[
                { value: 'All', label: 'All Methods' },
                { value: 'UPI Advance', label: 'UPI Advance (₹20)' },
                { value: 'Cash', label: 'Cash' },
                { value: 'UPI', label: 'UPI' },
                { value: 'Online', label: 'Online' },
              ]}
            />
          </div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label="Filter by transaction date"
            className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-3 py-2 text-xs font-semibold text-slate-700"
          />
        </div>
      </div>

      <DataTable
        columns={[
          { key: 'id', label: 'Booking ID', render: (r) => <span className="font-semibold text-[#6366F1]">{r.id}</span> },
          { key: 'customerName', label: 'Customer', render: (r) => <span className="font-semibold text-slate-900">{r.customerName}</span> },
          {
            key: 'price',
            label: 'Amount',
            render: (r) => (
              <div>
                <span className="font-bold text-slate-900">₹{r.price}</span>
                {r.advancePaid ? (
                  <span className="block text-[10px] font-semibold text-emerald-600">
                    ₹{r.advancePaid} adv • ₹{r.remainingAmount ?? Math.max(0, r.price - r.advancePaid)} due
                  </span>
                ) : null}
              </div>
            ),
          },
          { key: 'paymentMethod', label: 'Method' },
          {
            key: 'paymentStatus',
            label: 'Status',
            render: (r) => (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  String(r.paymentStatus || '').includes('Paid')
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {r.paymentStatus}
              </span>
            ),
          },
          { key: 'date', label: 'Transaction Date' },
          {
            key: 'screenshot',
            label: 'Proof',
            render: (r) =>
              r.paymentScreenshot ? (
                <button
                  type="button"
                  onClick={() => setPreviewImage(r.paymentScreenshot)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0F2859] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1D4ED8]"
                >
                  <Eye size={12} /> Screenshot
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">—</span>
              ),
          },
        ]}
        data={filtered}
      />
    </div>
  );
}
