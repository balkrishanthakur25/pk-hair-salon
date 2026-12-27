import React from 'react';
import EmptyState from './EmptyState';

export default function DataTable({ columns = [], data = [], emptyTitle = 'No data available' }) {
  if (!data.length) {
    return <EmptyState title={emptyTitle} />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold tracking-wide text-slate-700">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-5 py-3.5">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((row, idx) => (
            <tr
              key={row.id || idx}
              className={`transition hover:bg-indigo-50/40 ${idx % 2 === 1 ? 'bg-[#F8F9FB]/70' : 'bg-white'}`}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-5 py-3.5 text-slate-800">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
