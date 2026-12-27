import React from 'react';
import { Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PricingCard({ service }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-indigo-300">
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-semibold text-[#4F46E5]">
            {service.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock size={14} className="text-[#6366F1]" />
            {service.duration} mins
          </span>
        </div>
        <h3 className="mt-3 text-lg font-bold text-slate-900">{service.name}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{service.description}</p>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="block text-[11px] text-slate-400">Starting Price</span>
          <span className="text-2xl font-bold text-slate-900">₹{service.price}</span>
        </div>
        <Link
          to={`/book?service=${service.id}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#131519] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          Book Now <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
