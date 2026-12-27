import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, MapPin, Clock, Calendar } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function AboutPage() {
  const { business } = useSalon();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <span className="text-xs font-semibold text-[#6366F1] uppercase">About PK Salon</span>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{business.name} — Men&apos;s Grooming Studio</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {business.name} is a dedicated men&apos;s hair and grooming salon offering clean haircuts (₹60), hair &amp; beard combos (₹150), facials, hair color, and relaxing head massages with a punctual 45-minute slot per person.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8F9FB] p-4">
            <MapPin size={18} className="mt-0.5 shrink-0 text-[#6366F1]" />
            <div>
              <p className="text-xs font-bold text-slate-900">Shop Address</p>
              <p className="text-xs text-slate-600">{business.address}</p>
              <p className="text-xs font-semibold text-[#6366F1]">{business.landmark}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8F9FB] p-4">
            <Clock size={18} className="mt-0.5 shrink-0 text-[#6366F1]" />
            <div>
              <p className="text-xs font-bold text-slate-900">Opening Hours</p>
              <p className="text-xs text-slate-600">Monday – Sunday</p>
              <p className="text-xs font-semibold text-[#6366F1]">{business.openingHours}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <img src="/images/salon-interior.png" alt="PK Salon Interior" className="h-72 w-full object-cover" />
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <iframe
            title="PK Salon Map"
            src="https://www.google.com/maps?q=Turpura,+Bastar,+Chhattisgarh,+India&output=embed"
            className="h-72 w-full border-0"
            loading="lazy"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <Sparkles size={20} className="text-[#6366F1]" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Our Barbers</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
            Served by experienced stylists <strong>PRAHLAD SEN</strong> and <strong>NIRMAL SEN</strong> with sanitized tools and zero waiting using our online token system.
          </p>
        </div>
        <div className="flex flex-col justify-between rounded-2xl bg-[#131519] p-6 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <ShieldCheck size={24} className="text-[#818CF8]" />
            <div>
              <h3 className="text-lg font-bold">Book Your 45-Min Slot</h3>
              <p className="text-xs text-slate-400">Instant digital token &amp; 10-min reminder alert</p>
            </div>
          </div>
          <Link to="/book" className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-[#6366F1] px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600">
            <Calendar size={15} /> Book Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}
