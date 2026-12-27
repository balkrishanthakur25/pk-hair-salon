import React from 'react';
import { Link } from 'react-router-dom';
import { Gift, Calendar, ArrowRight } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function OffersPage() {
  const { offers } = useSalon();

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Offers &amp; Packages</h1>
        <p className="mt-1 text-xs text-slate-500">Special promotional packages and coupon codes.</p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {offers.filter((o) => o.active).map((offer) => (
          <div key={offer.id} className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <Gift size={13} /> {offer.discountPercent}% OFF
                </span>
                <span className="rounded-lg bg-[#EEF2FF] px-2.5 py-1 font-mono text-xs font-semibold text-[#4F46E5]">{offer.code}</span>
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">{offer.title}</h2>
              <p className="mt-1.5 text-xs text-slate-500">{offer.description}</p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar size={13} className="text-[#6366F1]" /> Valid until: {offer.validUntil}
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div>
                <span className="mr-2 text-xs text-slate-400 line-through">₹{offer.originalPrice}</span>
                <span className="text-2xl font-bold text-slate-900">₹{offer.offerPrice}</span>
              </div>
              <Link to={`/book?service=${offer.serviceId}`} className="inline-flex items-center gap-1.5 rounded-xl bg-[#131519] px-4 py-2 text-xs font-semibold text-white">
                Book Now <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
