import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Crown, QrCode, RotateCcw, Star } from 'lucide-react';
import royalLogo from '../../assets/pk-royal-logo.jpg';
import { useSalon } from '../../context/SalonContext';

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
      className={`pointer-events-none h-11 w-11 text-[#D4AF37] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 58V18C4 10.268 10.268 4 18 4H58"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M10 46V20C10 14.477 14.477 10 20 10H46"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      <path
        d="M16 16C18 10 26 10 28 15C22 15 19 19 19 25C13 23 13 18 16 16Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <circle cx="8" cy="8" r="2.2" fill="#F7E29C" />
    </svg>
  );
}

export default function TokenCard({ booking }) {
  const { customTokenQr } = useSalon();
  const [qrUrl, setQrUrl] = useState('');
  const [showQrBack, setShowQrBack] = useState(false);

  useEffect(() => {
    setShowQrBack(false);
    if (!booking) return;
    if (customTokenQr?.mode === 'image' && customTokenQr.imageUrl) {
      setQrUrl(customTokenQr.imageUrl);
      return;
    }
    const payload =
      customTokenQr?.mode === 'upi' && customTokenQr.upiId
        ? `upi://pay?pa=${encodeURIComponent(customTokenQr.upiId.trim())}&pn=${encodeURIComponent('PK HAIR SALON')}&am=${booking.price}&cu=INR&tn=${encodeURIComponent(`Token #${booking.tokenNumber}`)}`
        : `PK HAIR SALON | TOKEN #${booking.tokenNumber} | ID:${booking.id} | ${booking.customerName} | ${booking.serviceName} | ${booking.staffName} | ${booking.date} ${booking.time}`;
    QRCode.toDataURL(payload, {
      width: 220,
      margin: 1,
      color: { dark: '#050505', light: '#FFFDF5' },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [booking, customTokenQr]);

  if (!booking) return null;

  const todayIso = new Date().toISOString().slice(0, 10);
  const isAdvance = booking.date > todayIso && booking.status !== 'Cancelled';
  const qrCaption =
    customTokenQr?.mode !== 'auto' && customTokenQr?.label
      ? customTokenQr.label
      : customTokenQr?.mode === 'upi' && customTokenQr?.upiId
      ? `Scan & Pay • UPI: ${customTokenQr.upiId}`
      : 'Scan & Verify at Salon Desk';

  return (
    <div
      onClick={() => setShowQrBack((prev) => !prev)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setShowQrBack((prev) => !prev);
        }
      }}
      className={`relative mx-auto w-full max-w-sm cursor-pointer overflow-hidden rounded-[26px] border-2 bg-gradient-to-b from-[#081A33] via-[#051021] to-[#040A15] p-2.5 text-white shadow-[0_24px_60px_rgba(2,8,23,0.75)] transition-all duration-300 hover:shadow-[0_24px_65px_rgba(212,175,55,0.28)] ${
        isAdvance ? 'border-red-400/90' : 'border-[#D4AF37]'
      }`}
    >
      {/* Inner Gold Ornamental Frame */}
      <div className="relative overflow-hidden rounded-[20px] border border-[#D4AF37]/65 bg-[radial-gradient(circle_at_50%_18%,rgba(212,175,55,0.14),transparent_55%)] px-4 pt-4 pb-5">
        <CornerOrnament className="absolute top-1 left-1" />
        <CornerOrnament className="absolute top-1 right-1 rotate-90" />
        <CornerOrnament className="absolute bottom-1 left-1 -rotate-90" />
        <CornerOrnament className="absolute right-1 bottom-1 rotate-180" />

        {!showQrBack ? (
          <div className="relative z-10">
            {/* Top Crown + VIP TOKEN */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-[#D4AF37]">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#D4AF37]" />
                <Crown size={18} className="fill-[#D4AF37] text-[#F7E29C]" />
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#D4AF37]" />
              </div>

              <div className="mt-1 flex items-center justify-center gap-2">
                <Star size={14} className="fill-[#F7E29C] text-[#D4AF37]" />
                <span className="bg-gradient-to-b from-[#FFF1B8] via-[#D4AF37] to-[#9E751B] bg-clip-text text-xl font-black tracking-[0.14em] text-transparent">
                  VIP TOKEN
                </span>
                <Star size={14} className="fill-[#F7E29C] text-[#D4AF37]" />
              </div>

              <div className="mx-auto mt-1 h-px w-32 bg-gradient-to-r from-transparent via-[#D4AF37]/75 to-transparent" />
            </div>

            {/* Official Royal Logo with Gold Laurel Wings */}
            <div className="mt-3 flex flex-col items-center text-center">
              <div className="relative flex items-center justify-center">
                <svg viewBox="0 0 40 60" className="h-14 w-9 -mr-1 text-[#D4AF37]" fill="currentColor" aria-hidden="true">
                  <path d="M36 52C18 46 10 30 14 8C16 14 21 19 28 21C22 23 19 28 21 35C24 30 29 29 34 31C27 35 25 42 36 52Z" fillOpacity="0.78" />
                </svg>
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-[#F7E29C] bg-[#050505] shadow-[0_0_28px_rgba(212,175,55,0.4)]">
                  <img
                    src={royalLogo}
                    alt="PK HAIR SALON Royal Logo"
                    className="h-full w-full object-cover"
                  />
                </div>
                <svg viewBox="0 0 40 60" className="h-14 w-9 -ml-1 scale-x-[-1] text-[#D4AF37]" fill="currentColor" aria-hidden="true">
                  <path d="M36 52C18 46 10 30 14 8C16 14 21 19 28 21C22 23 19 28 21 35C24 30 29 29 34 31C27 35 25 42 36 52Z" fillOpacity="0.78" />
                </svg>
              </div>

              <h3 className="mt-2 bg-gradient-to-b from-[#FFF1B8] via-[#D4AF37] to-[#B08320] bg-clip-text text-lg font-black tracking-[0.14em] text-transparent uppercase">
                PK HAIR SALON
              </h3>
              <p className="text-[9px] font-semibold tracking-[0.22em] text-[#F5E6B3]/85 uppercase">
                Royal Luxury • Turpura, Bastar
              </p>
            </div>

            {/* Ornate TOKEN # Plaque */}
            <div className="mx-auto mt-3.5 rounded-2xl border border-[#D4AF37]/80 bg-gradient-to-b from-[#0A1F3E]/95 to-[#050F20]/95 px-4 py-2.5 text-center shadow-[inset_0_0_18px_rgba(212,175,55,0.16)]">
              <div
                className={`text-3xl font-black tracking-wider ${
                  isAdvance
                    ? 'text-red-300'
                    : 'bg-gradient-to-b from-[#FFF3C4] via-[#E5BE53] to-[#B38421] bg-clip-text text-transparent'
                }`}
              >
                TOKEN #{booking.tokenNumber}
              </div>
              <div className="mt-1 flex items-center justify-center gap-2 text-[11px] font-extrabold tracking-[0.22em] text-[#F5E6B3] uppercase">
                <span className="h-px w-6 bg-[#D4AF37]/70" />
                <span>{String(booking.status || 'Confirmed').toUpperCase()}</span>
                <span className="h-px w-6 bg-[#D4AF37]/70" />
              </div>
            </div>

            {/* Ornate Details Box */}
            <div className="mt-3.5 rounded-xl border border-[#D4AF37]/60 bg-[#051225]/80 px-3.5 py-2.5 text-left">
              <div className="space-y-1.5 text-[11.5px]">
                {[
                  ['Booking ID:', booking.id],
                  ['Date:', formatFullDate(booking.date)],
                  ['Time Slot:', `${booking.time} (${booking.duration || 30} min)`],
                  ['Customer Name:', booking.customerName],
                  ['Phone:', booking.customerPhone],
                  ['Service:', booking.serviceName],
                  ['Barber / Staff:', booking.staffName],
                ].map(([label, value], idx, arr) => (
                  <div
                    key={label}
                    className={`flex items-center justify-between gap-2 pb-1.5 ${
                      idx < arr.length - 1 ? 'border-b border-[#D4AF37]/20' : 'pb-0'
                    }`}
                  >
                    <span className="text-[#CBD5E1]">{label}</span>
                    <span className="text-right font-bold text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total Amount + QR Code Box */}
            <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/75 bg-gradient-to-r from-[#071933] to-[#051021] p-3 shadow-[inset_0_0_16px_rgba(212,175,55,0.12)]">
              <div className="min-w-0 flex-1 text-left">
                <span className="block text-[10px] font-bold tracking-[0.16em] text-[#D4AF37] uppercase">
                  Total Amount
                </span>
                <span className="mt-0.5 block bg-gradient-to-b from-[#FFF1B8] via-[#E5BE53] to-[#B0821E] bg-clip-text text-3xl font-black text-transparent">
                  ₹{booking.price}
                </span>
                <p className="mt-1 truncate text-[10px] font-medium text-[#E2E8F0]">
                  {qrCaption}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowQrBack(true);
                }}
                title="Tap to enlarge QR"
                className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#D4AF37] bg-[#FFFDF5] p-1 shadow-md transition hover:scale-105"
              >
                {qrUrl ? (
                  <img
                    src={qrUrl}
                    alt="Token QR Code"
                    style={{
                      transform: `translate(${customTokenQr?.offsetX || 0}%, ${customTokenQr?.offsetY || 0}%) scale(${customTokenQr?.zoom || 1})`,
                    }}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#051021]">
                    <QrCode size={28} />
                  </div>
                )}
              </button>
            </div>

            {/* Footer */}
            <div className="mt-3.5 text-center">
              <p className="text-[10.5px] font-bold text-[#F5E6B3]">
                Contact: 9238790128 • Near Ram Mandir, Turpura, Bastar
              </p>
              <p className="mt-0.5 text-[10px] italic text-slate-300/80">
                Kripya time se 5 minute pehle aayein. Dhanyavaad!
              </p>
            </div>
          </div>
        ) : (
          /* BACK OF TOKEN CARD — FULL ENLARGED QR CODE */
          <div className="relative z-10 flex min-h-[470px] flex-col items-center justify-between py-5 text-center">
            <div>
              <div className="mx-auto h-14 w-14 overflow-hidden rounded-full border-2 border-[#D4AF37] bg-[#050505]">
                <img src={royalLogo} alt="PK HAIR SALON" className="h-full w-full object-cover" />
              </div>
              <h3 className="mt-2 text-base font-black tracking-[0.18em] text-[#D4AF37] uppercase">
                PK HAIR SALON
              </h3>
              <p className="mt-0.5 text-xs font-bold text-white">
                VIP TOKEN #{booking.tokenNumber} • {booking.customerName}
              </p>
              <p className="text-[11px] text-[#F5E6B3]">
                {booking.date} at {booking.time}
              </p>
            </div>

            <div className="my-4 h-52 w-52 overflow-hidden rounded-2xl border-2 border-[#D4AF37] bg-[#FFFDF5] p-2.5 shadow-[0_0_32px_rgba(212,175,55,0.32)]">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt="Token Verification QR Code"
                  style={{
                    transform: `translate(${customTokenQr?.offsetX || 0}%, ${customTokenQr?.offsetY || 0}%) scale(${customTokenQr?.zoom || 1})`,
                  }}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-slate-600">
                  Generating QR...
                </div>
              )}
            </div>

            <div className="w-full space-y-3 px-2">
              <p className="text-xs font-bold text-[#F7E29C]">{qrCaption}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowQrBack(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/70 bg-[#D4AF37]/15 px-4 py-2 text-xs font-bold text-[#F7E29C] transition hover:bg-[#D4AF37]/25"
              >
                <RotateCcw size={13} /> Back to VIP Token
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
