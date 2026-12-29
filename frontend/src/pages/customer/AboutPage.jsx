import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, MapPin, Clock, Calendar, Award, Instagram } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function AboutPage() {
  const { business, staff } = useSalon();
  const prahlad = staff.find((s) => s.id === 'stf-1') || staff[0];
  const nirmal = staff.find((s) => s.id === 'stf-2') || staff[1];

  return (
    <div className="space-y-6">
      {/* Luxury Royal Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-[#07152E] text-white shadow-xl">
        <img
          src="/images/salon-interior.png"
          alt="PK Hair Salon Interior"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative z-10 bg-gradient-to-r from-[#050C1B]/95 via-[#07152E]/85 to-[#07152E]/65 p-6 sm:p-9">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-[#F7E29C] uppercase">
            <Sparkles size={12} /> Royal Men&apos;s Grooming Studio
          </span>
          <h1 className="mt-3 text-2xl font-black tracking-wide text-[#F7E29C] sm:text-4xl">
            PK HAIR SALON
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-200 sm:text-sm">
            {business.name} ({business.shortAddress}, {business.landmark}) — owned by{' '}
            <strong className="text-[#F7E29C]">PRAHLAD SEN</strong>. Offering precision haircuts (₹60),
            hair &amp; beard combos (₹150), facials, hair color, and relaxing head massages with instant VIP token booking.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
              <Award size={17} className="mt-0.5 shrink-0 text-[#F7E29C]" />
              <div>
                <p className="text-[11px] font-bold text-[#F7E29C]">Shop Owner</p>
                <p className="text-xs font-extrabold text-white">PRAHLAD SEN</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
              <MapPin size={17} className="mt-0.5 shrink-0 text-[#F7E29C]" />
              <div>
                <p className="text-[11px] font-bold text-[#F7E29C]">Location</p>
                <p className="text-xs text-white">{business.shortAddress} • {business.landmark}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-xs">
              <Clock size={17} className="mt-0.5 shrink-0 text-[#F7E29C]" />
              <div>
                <p className="text-[11px] font-bold text-[#F7E29C]">Opening Hours</p>
                <p className="text-xs text-white">{business.openingHours} (1–1:30 PM Lunch)</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Barbers: PRAHLAD SEN & NIRMAL SEN */}
      <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#163a7a] sm:text-xl">Meet Our Stylists</h2>
            <p className="text-xs text-slate-500">Experienced grooming specialists at PK Hair Salon.</p>
          </div>
          <Link to="/book" className="text-xs font-bold text-[#2563EB] hover:underline">
            Book Now →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              member: prahlad,
              roleTag: 'Owner & Senior Stylist',
              bio: 'Owner of PK Hair Salon specializing in modern fades, precision haircuts, and sharp beard sculpting with clean sanitized tools.',
            },
            {
              member: nirmal,
              roleTag: 'Senior Hair & Grooming Stylist',
              bio: 'Expert in classic & trendy haircuts, natural hair coloring, relaxing oil champi, and detox facials.',
            },
          ].map(
            ({ member, roleTag, bio }) =>
              member && (
                <div
                  key={member.id}
                  className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4 sm:flex-row sm:items-center"
                >
                  <img
                    src={member.image}
                    alt={member.name}
                    className="h-28 w-28 shrink-0 rounded-2xl border-2 border-[#D4AF37]/60 object-cover object-top shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8] uppercase">
                      {roleTag}
                    </span>
                    <h3 className="mt-1 text-base font-extrabold text-[#0f2d6b]">{member.name}</h3>
                    <p className="text-[11px] font-semibold text-slate-600">{member.specialization}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{bio}</p>
                    {member.instagram && (
                      <a
                        href={member.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-pink-600 hover:underline"
                      >
                        <Instagram size={12} /> @__.prahlad.__07
                      </a>
                    )}
                  </div>
                </div>
              )
          )}
        </div>
      </div>

      {/* Interior + Live Map */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
          <img src="/images/salon-interior.png" alt="PK Salon Interior" className="h-72 w-full object-cover" />
        </div>
        <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
          <iframe
            title="PK Salon Map"
            src="https://www.google.com/maps?q=Turpura,+Bastar,+Chhattisgarh,+India&output=embed"
            className="h-72 w-full border-0"
            loading="lazy"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#07152E] to-[#13357B] p-6 text-white shadow-md">
        <div className="flex items-center gap-3">
          <ShieldCheck size={26} className="text-[#F7E29C]" />
          <div>
            <h3 className="text-base font-bold sm:text-lg">Book Your Dedicated Slot</h3>
            <p className="text-xs text-blue-100">Instant VIP token &amp; 10-min before turn vibration alert</p>
          </div>
        </div>
        <Link
          to="/book"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] px-5 py-2.5 text-xs font-extrabold text-[#050505] shadow-md hover:opacity-95"
        >
          <Calendar size={15} /> Book Appointment
        </Link>
      </div>
    </div>
  );
}
