import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import ServiceCard from '../../components/customer/ServiceCard';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import EmptyState from '../../components/common/EmptyState';

export default function ServicesPage() {
  const { services } = useSalon();
  const [search, setSearch] = useState('');

  const activeServices = services.filter((s) => s.active);
  const filtered = activeServices.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-[#F8FAFF] to-[#EFF6FF] p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest text-[#2563EB] uppercase">
              <Sparkles size={12} /> PK Hair Salon Menu
            </span>
            <h1 className="mt-0.5 text-2xl font-extrabold text-[#0f2d6b] sm:text-3xl">Our Services</h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Clean haircuts, beard sculpting, facials &amp; grooming packages in INR (₹).
            </p>
          </div>
          <span className="rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1D4ED8] shadow-xs">
            {filtered.length} Services
          </span>
        </div>

        {/* Glowing Search Bar */}
        <div className="pk-glow-border mt-4 rounded-2xl bg-white p-1 shadow-sm">
          <SearchFilterBar
            search={search}
            onSearchChange={setSearch}
            placeholder="Search haircut, beard, facial, hair color..."
          />
        </div>
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((svc) => (
            <ServiceCard key={svc.id} service={svc} />
          ))}
        </div>
      ) : (
        <EmptyState title="No matching services" description="Try another keyword or clear your search." />
      )}
    </div>
  );
}
