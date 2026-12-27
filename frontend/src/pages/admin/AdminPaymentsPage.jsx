import React, { useState } from 'react';
import { useSalon } from '../../context/SalonContext';
import DataTable from '../../components/common/DataTable';
import SearchFilterBar from '../../components/common/SearchFilterBar';

export default function AdminPaymentsPage() {
  const { bookings } = useSalon();
  const [search, setSearch] = useState('');
  const [method, setMethod] = useState('All');

  const filtered = bookings.filter((b) => {
    const matchMethod = method === 'All' || b.paymentMethod === method;
    const matchSearch =
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase());
    return matchMethod && matchSearch;
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Payment Management</h1>
        <p className="mt-0.5 text-xs text-slate-500">Cash, UPI, and Online payment records in INR (₹).</p>
        <div className="mt-4">
          <SearchFilterBar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search booking ID or customer..."
            filterValue={method}
            onFilterChange={setMethod}
            filterOptions={[
              { value: 'All', label: 'All Methods' },
              { value: 'Cash', label: 'Cash' },
              { value: 'UPI', label: 'UPI' },
              { value: 'Online', label: 'Online' },
            ]}
          />
        </div>
      </div>

      <DataTable
        columns={[
          { key: 'id', label: 'Booking ID', render: (r) => <span className="font-semibold text-[#6366F1]">{r.id}</span> },
          { key: 'customerName', label: 'Customer', render: (r) => <span className="font-semibold text-slate-900">{r.customerName}</span> },
          { key: 'price', label: 'Amount', render: (r) => <span className="font-bold text-slate-900">₹{r.price}</span> },
          { key: 'paymentMethod', label: 'Method' },
          {
            key: 'paymentStatus',
            label: 'Status',
            render: (r) => (
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {r.paymentStatus}
              </span>
            ),
          },
          { key: 'date', label: 'Transaction Date' },
        ]}
        data={filtered}
      />
    </div>
  );
}
