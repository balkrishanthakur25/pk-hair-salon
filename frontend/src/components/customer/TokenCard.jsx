import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, RotateCcw } from 'lucide-react';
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

const STATUS_BADGE = {
  Confirmed: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  'In Progress': 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  Pending: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  Completed: 'border-blue-400/40 bg-blue-500/15 text-blue-200',
  Cancelled: 'border-red-400/40 bg-red-500/15 text-red-300',
};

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
      : 'Scan QR at salon desk';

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
      className={`mx-auto w-full max-w-sm cursor-pointer overflow-hidden rounded-3xl border-2 bg-[#050505] text-white shadow-2xl transition-all duration-300 hover:shadow-[0_18px_45px_rgba(212,175,55,0.25)] ${
        isAdvance ? 'border-red-500/80' : 'border-[#D4AF37]/80'
      }`}
    >
      {!showQrBack ? (
        /* FRONT OF TOKEN CARD */
        <div>
          <div className="relative bg-gradient-to-b from-[#07152E] via-[#050505] to-[#050505] px-6 pt-6 pb-4 text-center">
            <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#D4AF37] bg-[#050505] shadow-[0_0_24px_rgba(212,175,55,0.28)]">
              <img
                src={royalLogo}
                alt="PK HAIR SALON Royal Logo"
                className="h-full w-full object-cover"
              />
            </div>

            <h3 className="mt-3 text-lg font-extrabold tracking-[0.22em] text-[#D4AF37] uppercase">
              PK HAIR SALON
            </h3>
            <p className="mt-0.5 text-[10px] font-semibold tracking-[0.22em] text-[#F5E6B3]/80 uppercase">
              Royal Luxury • Turpura, Bastar
            </p>

            {/* Prominent Token Number */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`rounded-2xl border px-5 py-1.5 text-2xl font-black tracking-wider ${
                  isAdvance
                    ? 'border-red-400/60 bg-red-500/20 text-red-200'
                    : 'border-[#D4AF37]/60 bg-gradient-to-r from-[#D4AF37]/20 to-[#07152E] text-[#F7E29C]'
                }`}
              >
                TOKEN #{booking.tokenNumber}
              </span>
              {isAdvance && (
                <span className="rounded-full border border-red-400/50 bg-red-500/20 px-3 py-1 text-[10px] font-bold text-red-200 uppercase">
                  Advance / Tomorrow
                </span>
              )}
            </div>

            <p className="mt-3 text-3xl font-black tracking-tight text-white">
              {booking.time}
            </p>
            <p className={`mt-0.5 text-xs font-medium ${isAdvance ? 'text-red-300' : 'text-[#F5E6B3]'}`}>
              {formatFullDate(booking.date)}
            </p>
          </div>

          <div className="mx-5 border-t border-dashed border-[#D4AF37]/60" />

          <div className="px-6 py-4 text-left">
            <div className="space-y-2 text-xs">
              {[
                ['Booking ID', booking.id],
                ['Customer', booking.customerName],
                ['Phone', booking.customerPhone],
                ['Service', booking.serviceName],
                ['Duration', `${booking.duration || 45} min`],
                ['Barber / Staff', booking.staffName],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <span className="text-slate-400">{label}</span>
                  <span className="font-bold text-white">{value}</span>
                </div>
              ))}
            </div>

            {/* Total + Click-to-Reveal QR Button */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-r from-[#07152E] to-[#0D1F42] px-4 py-3">
              <div>
                <span className="block text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  Total Amount
                </span>
                <span className="text-2xl font-black text-[#F7E29C]">₹{booking.price}</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowQrBack(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] px-3.5 py-2 text-[11px] font-extrabold text-[#050505] shadow-md transition hover:scale-105 active:scale-95"
              >
                <QrCode size={15} /> Show QR Code
              </button>
            </div>

            <div className="mt-3 text-center text-[10px] text-slate-400">
              <p className="font-semibold text-[#F5E6B3]">
                Contact: 9238790128 • Near Ram Mandir, Turpura, Bastar
              </p>
              <p className="mt-0.5">Tap card to flip &amp; view QR Code on back</p>
            </div>
          </div>
        </div>
      ) : (
        /* BACK OF TOKEN CARD — FULL QR CODE */
        <div className="flex min-h-[460px] flex-col items-center justify-between bg-gradient-to-b from-[#07152E] via-[#050505] to-[#050505] px-6 py-7 text-center">
          <div>
            <div className="mx-auto h-14 w-14 overflow-hidden rounded-full border-2 border-[#D4AF37] bg-[#050505]">
              <img src={royalLogo} alt="PK HAIR SALON" className="h-full w-full object-cover" />
            </div>
            <h3 className="mt-2 text-base font-extrabold tracking-[0.2em] text-[#D4AF37] uppercase">
              PK HAIR SALON
            </h3>
            <p className="mt-0.5 text-xs font-bold text-white">
              TOKEN #{booking.tokenNumber} • {booking.customerName}
            </p>
            <p className="text-[11px] text-[#F5E6B3]">
              {booking.date} at {booking.time}
            </p>
          </div>

          <div className="my-4 h-48 w-48 overflow-hidden rounded-2xl border-2 border-[#D4AF37] bg-[#FFFDF5] p-2 shadow-[0_0_30px_rgba(212,175,55,0.28)]">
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

          <div className="w-full space-y-3">
            <p className="text-xs font-bold text-[#F7E29C]">{qrCaption}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowQrBack(false);
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-white/10 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <RotateCcw size={14} /> Back to Token Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
