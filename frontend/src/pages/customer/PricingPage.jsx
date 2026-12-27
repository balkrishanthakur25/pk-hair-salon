import React from 'react';
import { useSalon } from '../../context/SalonContext';
import PricingCard from '../../components/customer/PricingCard';

export default function PricingPage() {
  const { services } = useSalon();
  const active = services.filter((s) => s.active);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#0f2d6b]">Service Pricing</h1>
        <p className="mt-1 text-xs text-slate-500">All prices in Indian Rupees (₹).</p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {active.map((svc) => (
          <PricingCard key={svc.id} service={svc} />
        ))}
      </div>
    </div>
  );
}
