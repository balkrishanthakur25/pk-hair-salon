import React from 'react';
import { Crown, Star } from 'lucide-react';
import royalLogo from '../../assets/pk-royal-logo.jpg';

function formatFullDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function CornerOrnament({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`pointer-events-none h-8 w-8 text-[#D4AF37] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 58V18C4 10.268 10.268 4 18 4H58" stroke="currentColor" strokeWidth="2" />
      <path d="M10 46V20C10 14.477 14.477 10 20 10H46" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
      <path d="M16 16C18 10 26 10 28 15C22 15 19 19 19 25C13 23 13 18 16 16Z" fill="currentColor" fillOpacity="0.85" />
      <circle cx="8" cy="8" r="2.2" fill="#F7E29C" />
    </svg>
  );
}

export default function TokenCard({ booking }) {
  if (!booking) return null;

  const todayIso = new Date().toISOString().slice(0, 10);
  const isAdvance = booking.date > todayIso && booking.status !== 'Cancelled';
  const durationLabel =
    Number(booking.duration) === 60
      ? '1 hr (60 min)'
      : `${booking.duration || 40} min`;

  return (
    <div
      className={`relative mx-auto w-full max-w-[310px] overflow-hidden rounded-[22px] border-2 bg-gradient-to-b from-[#081A33] via-[#051021] to-[#040A15] p-1.5 text-white shadow-[0_18px_45px_rgba(2,8,23,0.68)] ${
        isAdvance ? 'border-red-400/90' : 'border-[#D4AF37]'
      }`}
    >
      <div className="relative overflow-hidden rounded-[16px] border border-[#D4AF37]/65 bg-[radial-gradient(circle_at_50%_18%,rgba(212,175,55,0.14),transparent_55%)] px-3.5 pt-2.5 pb-3">
        <CornerOrnament className="absolute top-1 left-1" />
        <CornerOrnament className="absolute top-1 right-1 rotate-90" />
        <CornerOrnament className="absolute bottom-1 left-1 -rotate-90" />
        <CornerOrnament className="absolute right-1 bottom-1 rotate-180" />

        <div className="relative z-10">
          {/* Top Crown + VIP TOKEN */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 text-[#D4AF37]">
              <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#D4AF37]" />
              <Crown size={14} className="fill-[#D4AF37] text-[#F7E29C]" />
              <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#D4AF37]" />
            </div>

            <div className="mt-0.5 flex items-center justify-center gap-1.5">
              <Star size={11} className="fill-[#F7E29C] text-[#D4AF37]" />
              <span className="bg-gradient-to-b from-[#FFF1B8] via-[#D4AF37] to-[#9E751B] bg-clip-text text-base font-black tracking-[0.14em] text-transparent">
                VIP TOKEN
              </span>
              <Star size={11} className="fill-[#F7E29C] text-[#D4AF37]" />
            </div>
          </div>

          {/* Official Royal Logo with Gold Laurel Wings */}
          <div className="mt-1.5 flex flex-col items-center text-center">
            <div className="relative flex items-center justify-center">
              <svg viewBox="0 0 40 60" className="h-9 w-6 -mr-1 text-[#D4AF37]" fill="currentColor" aria-hidden="true">
                <path d="M36 52C18 46 10 30 14 8C16 14 21 19 28 21C22 23 19 28 21 35C24 30 29 29 34 31C27 35 25 42 36 52Z" fillOpacity="0.78" />
              </svg>
              <div className="relative h-14 w-14 overflow-hidden rounded-full border-2 border-[#F7E29C] bg-[#050505] shadow-[0_0_20px_rgba(212,175,55,0.38)]">
                <img
                  src={royalLogo}
                  alt="PK HAIR SALON Royal Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <svg viewBox="0 0 40 60" className="h-9 w-6 -ml-1 scale-x-[-1] text-[#D4AF37]" fill="currentColor" aria-hidden="true">
                <path d="M36 52C18 46 10 30 14 8C16 14 21 19 28 21C22 23 19 28 21 35C24 30 29 29 34 31C27 35 25 42 36 52Z" fillOpacity="0.78" />
              </svg>
            </div>

            <h3 className="mt-1 bg-gradient-to-b from-[#FFF1B8] via-[#D4AF37] to-[#B08320] bg-clip-text text-sm font-black tracking-[0.14em] text-transparent uppercase">
              PK HAIR SALON
            </h3>
            <p className="text-[8px] font-semibold tracking-[0.2em] text-[#F5E6B3]/85 uppercase">
              Royal Luxury • Turpura, Bastar
            </p>
          </div>

          {/* Ornate TOKEN # Plaque */}
          <div className="mx-auto mt-2 rounded-xl border border-[#D4AF37]/80 bg-gradient-to-b from-[#0A1F3E]/95 to-[#050F20]/95 px-3 py-1.5 text-center shadow-[inset_0_0_14px_rgba(212,175,55,0.16)]">
            <div
              className={`text-2xl font-black tracking-wider ${
                isAdvance
                  ? 'text-red-300'
                  : 'bg-gradient-to-b from-[#FFF3C4] via-[#E5BE53] to-[#B38421] bg-clip-text text-transparent'
              }`}
            >
              TOKEN #{booking.tokenNumber}
            </div>
            <div className="flex items-center justify-center gap-2 text-[9.5px] font-extrabold tracking-[0.2em] text-[#F5E6B3] uppercase">
              <span className="h-px w-5 bg-[#D4AF37]/70" />
              <span>{String(booking.status || 'Confirmed').toUpperCase()}</span>
              <span className="h-px w-5 bg-[#D4AF37]/70" />
            </div>
          </div>

          {/* Compact Details Box */}
          <div className="mt-2 rounded-xl border border-[#D4AF37]/60 bg-[#051225]/80 px-3 py-1.5 text-left">
            <div className="space-y-1 text-[10.5px]">
              {[
                ['Booking ID:', booking.id],
                ['Date:', formatFullDate(booking.date)],
                ['Time Slot:', `${booking.time} (${durationLabel})`],
                ['Customer:', booking.customerName],
                ['Phone:', booking.customerPhone],
                ['Service:', booking.serviceName],
                ['Barber:', booking.staffName],
              ].map(([label, value], idx, arr) => (
                <div
                  key={label}
                  className={`flex items-center justify-between gap-2 pb-0.5 ${
                    idx < arr.length - 1 ? 'border-b border-[#D4AF37]/20' : 'pb-0'
                  }`}
                >
                  <span className="text-[#CBD5E1]">{label}</span>
                  <span className="text-right font-bold text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Large Bold Total Amount Heading (No QR) */}
          <div className="mt-2 rounded-xl border border-[#D4AF37]/75 bg-gradient-to-r from-[#071933] via-[#0A2347] to-[#051021] px-4 py-2.5 text-center shadow-[inset_0_0_16px_rgba(212,175,55,0.14)]">
            <span className="block text-[10px] font-extrabold tracking-[0.2em] text-[#D4AF37] uppercase">
              Total Amount
            </span>
            <span className="mt-0.5 block bg-gradient-to-b from-[#FFF1B8] via-[#E5BE53] to-[#B0821E] bg-clip-text text-3xl font-black text-transparent">
              ₹{booking.price}
            </span>
            {booking.advancePaid ? (
              <p className="mt-0.5 text-[10px] font-bold text-emerald-300">
                Advance Paid: ₹{booking.advancePaid} • Baaki Salon Me: ₹{booking.remainingAmount ?? Math.max(0, booking.price - booking.advancePaid)}
              </p>
            ) : null}
          </div>

          {/* Footer with Admin Contact 7974575860 */}
          <div className="mt-2 text-center">
            <p className="text-[9.5px] font-bold text-[#F5E6B3]">
              Contact: 7974575860 • Near Ram Mandir, Turpura, Bastar
            </p>
            <p className="mt-0.5 text-[9px] italic text-slate-300/80">
              Kripya time se 5 minute pehle aayein. Dhanyavaad!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
