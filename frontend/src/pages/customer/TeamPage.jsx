import React from 'react';
import { useSalon } from '../../context/SalonContext';
import StaffCard from '../../components/customer/StaffCard';

export default function TeamPage() {
  const { staff } = useSalon();

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#0f2d6b]">Our Team</h1>
        <p className="mt-1 text-xs text-slate-500">Sample staff profiles (editable from Admin Staff Management).</p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {staff.filter((m) => m.active).map((member) => (
          <StaffCard key={member.id} member={member} />
        ))}
      </div>
    </div>
  );
}
