import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Star, Sparkles, MapPin, Scissors, Bell, Send, CheckCircle2,
  AlertCircle, Instagram, Share2, Gift, X
} from 'lucide-react';
import { useSalon, generateAvatarFromName } from '../../context/SalonContext';
import StaffCard from '../../components/customer/StaffCard';

const HERO_SLIDES = [
  '/images/hero-salon.png',
  '/images/salon-interior.png',
  '/images/services/haircut.png',
  '/images/services/beard.png',
  '/images/services/hair-spa.png',
];

export default function HomePage() {
  const {
    business, staff, bookings, customerUser, addFeedback,
    shareDiscountUnlocked, triggerVibration, isSalonOpen: salonOpen, t
  } = useSalon();
  const prahladPhoto = staff.find((s) => s.id === 'stf-1')?.image || '/images/staff/stylist-1.png';

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayQueue = bookings
    .filter((b) => b.date === todayIso && b.status !== 'Cancelled')
    .sort((a, b) => Number(a.tokenNumber) - Number(b.tokenNumber));
  const tomorrowQueueCount = bookings.filter(
    (b) => b.date > todayIso && b.status !== 'Cancelled'
  ).length;
  const activeCutting =
    todayQueue.find((b) => b.status === 'In Progress') ||
    todayQueue.find((b) => b.status === 'Confirmed');
  const nextInQueue = todayQueue.find(
    (b) => b.id !== activeCutting?.id && (b.status === 'Confirmed' || b.status === 'Pending')
  );

  const [heroSlide, setHeroSlide] = useState(0);
  const [showInstaPopup, setShowInstaPopup] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);
  const [shareMsg, setShareMsg] = useState('');
  const [turnAlertToast, setTurnAlertToast] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  useEffect(() => {
    try {
      if (
        localStorage.getItem('pk_onboarding_done') === 'true' &&
        !sessionStorage.getItem('pk_insta_popup_seen')
      ) {
        setShowInstaPopup(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const closeInstaPopup = () => {
    setShowInstaPopup(false);
    try {
      sessionStorage.setItem('pk_insta_popup_seen', 'true');
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    const refUrl = `${window.location.origin}/?ref=${encodeURIComponent(customerUser.phone || 'PK')}`;
    const shareData = {
      title: 'PK Hair Salon — Turpura, Bastar',
      text: 'PK Hair Salon me slot book karein (Turpura, Bastar • Near Ram Mandir)! Naye user ko mere link se pehli booking par 10% OFF milega:',
      url: refUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      }
    } catch {
      // ignore cancelled share
    }
    triggerVibration([100, 50, 100]);
    setShareMsg('Referral link copied! Naye dost ke pehli booking par 10% OFF milega.');
    setTimeout(() => setShareMsg(''), 4500);
  };

  const handleTestTurnVibration = () => {
    triggerVibration([200, 100, 200, 100, 250]);
    setTurnAlertToast(true);
    setTimeout(() => setTurnAlertToast(false), 3500);
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addFeedback({
      customer: customerUser.isLoggedIn ? customerUser.name : 'Salon Visitor',
      service: 'PK Salon Experience',
      rating,
      comment: comment.trim(),
    });
    setComment('');
    setFeedbackSent(true);
    setTimeout(() => setFeedbackSent(false), 3000);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Closed Notice if outside 9 AM - 9 PM */}
      {!salonOpen && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          <AlertCircle size={18} className="shrink-0" />
          <span>Salon is Closed right now (9:00 AM – 9:00 PM). Same-day booking opens at 9:00 AM.</span>
        </div>
      )}

      {/* Clean Minimal Welcome Greeting (No heavy background box) */}
      <div className="px-1 pt-1">
        <p className="text-xl font-extrabold tracking-tight text-[#0f2d6b] sm:text-2xl">
          Hi, <span className="text-[#2563EB]">{customerUser.isLoggedIn ? customerUser.name : 'PK GUEST'}!</span>
        </p>
        <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">
          Welcome back to PK Hair Salon.
        </p>
      </div>

      {/* Hero Card with Vivid Auto-Sliding Salon Background */}
      <section className="relative overflow-hidden rounded-3xl bg-[#050505] text-white shadow-lg">
        <div className="absolute inset-0 overflow-hidden">
          {HERO_SLIDES.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt={`PK Salon Showcase ${idx + 1}`}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-in-out ${
                idx === heroSlide ? 'opacity-85 scale-105' : 'opacity-0 scale-100'
              }`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/80 via-[#07152E]/45 to-transparent" />
        </div>

        <div className="relative flex min-h-[210px] flex-col justify-center px-5 py-7 sm:min-h-[260px] sm:px-10 sm:py-10">
          <div className="max-w-xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl">
              Look Good. <span className="text-[#F7E29C]">Feel Great.</span>
            </h1>
            <p className="mt-2 text-xs font-medium text-white/90 drop-shadow-xs sm:text-sm">
              {t(
                "Royal Men's Grooming • Dedicated 30-min slots with instant VIP digital token.",
                'Royal Men Grooming • Har person ke liye 30-min slot aur instant VIP digital token.'
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] via-[#1D4ED8] to-[#2563EB] px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
              >
                {t('Book Appointment', 'Appointment Book Karein')} <ArrowRight size={15} />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/15 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/25 active:scale-95"
              >
                {t('Explore Services', 'Sabhi Services')}
              </Link>
            </div>
          </div>
        </div>

        {/* Slideshow Dots */}
        <div className="relative z-10 flex items-center justify-center gap-1.5 pb-3 sm:justify-end sm:pr-10">
          {HERO_SLIDES.map((src, idx) => (
            <button
              key={src}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setHeroSlide(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === heroSlide ? 'w-5 bg-[#D4AF37]' : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Live "Currently Cutting" + 10-Min SMS Alert + Today's Queue (Shown ONLY when active/upcoming bookings exist) */}
      {salonOpen && (todayQueue.length > 0 || tomorrowQueueCount > 0) && (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-[#EFF6FF] to-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center gap-3">
                {activeCutting ? (
                  <img
                    src={generateAvatarFromName(activeCutting.customerName)}
                    alt={activeCutting.customerName}
                    className="h-11 w-11 shrink-0 rounded-full border-2 border-[#D4AF37] bg-white object-cover shadow-sm"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#07152E] to-[#1D4ED8] text-[#D4AF37] shadow-sm">
                    <Scissors size={18} />
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-[#1D4ED8] uppercase sm:text-[11px]">
                    {t('Currently Cutting (Live)', 'Abhi Cutting Chal Rahi Hai (Live)')}
                  </span>
                  {activeCutting ? (
                    <>
                      <p className="text-sm font-bold text-slate-900 sm:text-base">
                        Token #{activeCutting.tokenNumber} — {activeCutting.customerName}
                      </p>
                      <p className="text-[11px] text-slate-500 sm:text-xs">
                        With {activeCutting.staffName} • {activeCutting.serviceName}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-emerald-700 sm:text-base">{t('All Tokens Available', 'Sabhi Tokens Khali Hain')}</p>
                      <p className="text-[11px] text-slate-500">{t('Chair is free — Book your 30-min slot now!', 'Chair khali hai — Apna 30-min slot abhi book karein!')}</p>
                    </>
                  )}
                </div>
              </div>
              {activeCutting ? (
                <span className="shrink-0 rounded-full bg-[#07152E] px-3 py-1 text-xs font-bold text-[#D4AF37] border border-[#D4AF37]/50">
                  #{activeCutting.tokenNumber}
                </span>
              ) : (
                <Link
                  to="/book"
                  className="shrink-0 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs"
                >
                  Book Now
                </Link>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-white to-[#EFF6FF] p-4 shadow-sm sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm">
                  <Bell size={18} />
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-amber-700 uppercase sm:text-[11px]">
                    10-Min Before Turn SMS &amp; Vibrate Alert
                  </span>
                  {nextInQueue ? (
                    <>
                      <p className="text-xs font-bold text-slate-900 sm:text-sm">
                        Next: Token #{nextInQueue.tokenNumber} — {nextInQueue.customerName} ({nextInQueue.time})
                      </p>
                      <p className="text-[11px] text-slate-500">Phone vibrates &amp; alerts 10 mins before turn.</p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-600">Book a slot for a 10-minute reminder alert.</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleTestTurnVibration}
                className="shrink-0 rounded-xl border border-amber-300 bg-amber-100/80 px-2.5 py-1.5 text-[10px] font-bold text-amber-900 transition hover:bg-amber-200 active:scale-95"
              >
                Test Alert
              </button>
            </div>
          </section>

          {/* Public Today's Live Token Queue (Side-by-Side) */}
          {(todayQueue.length > 0 || tomorrowQueueCount > 0) && (
            <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#163a7a] sm:text-base">
                  Today&apos;s Token Queue ({todayQueue.length} Booked)
                </h2>
                <div className="flex items-center gap-2">
                  {tomorrowQueueCount > 0 && (
                    <Link
                      to="/my-appointments"
                      className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[10px] font-bold text-red-700"
                    >
                      Tomorrow: {tomorrowQueueCount}
                    </Link>
                  )}
                  <Link to="/my-appointments" className="text-xs font-bold text-[#2563EB] hover:underline">
                    View Tokens →
                  </Link>
                </div>
              </div>

              {todayQueue.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {todayQueue.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-[#F8FAFF] p-2.5"
                    >
                      <img
                        src={generateAvatarFromName(item.customerName)}
                        alt={item.customerName}
                        className="h-8 w-8 shrink-0 rounded-full border border-[#D4AF37] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-slate-900">
                          {idx === 0 ? '1st • ' : ''}#{item.tokenNumber} {item.customerName}
                        </p>
                        <p className="truncate text-[10px] text-slate-500">
                          {item.time} • {item.staffName}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {turnAlertToast && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900 shadow-sm">
          <Bell size={16} className="text-amber-600" />
          <span>Turn Alert: Your haircut turn is in 10 minutes! (Vibration triggered)</span>
        </div>
      )}

      {/* Instagram Follow Card (Glowing Border) + Share & Refer Card */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="pk-glow-border flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-pink-50 via-white to-purple-50 p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-0.5 shadow-sm">
              <img
                src={prahladPhoto}
                alt="Prahlad Sen Instagram"
                className="h-full w-full rounded-full border-2 border-white object-cover object-top"
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-pink-600 uppercase">
                <Instagram size={11} /> Prahlad Sen
              </span>
              <p className="text-sm font-bold text-slate-900">@__.prahlad.__07</p>
              <p className="text-[11px] text-slate-500">Latest haircuts, fades &amp; grooming reels</p>
            </div>
          </div>
          <a
            href="https://www.instagram.com/__.prahlad.__07/"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 active:scale-95"
          >
            Follow
          </a>
        </div>

        <div className="pk-card-hover flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-[#07152E] via-[#0F2859] to-[#1D4ED8] p-4 text-white shadow-md sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#F7E29C] shadow-sm">
              <Gift size={18} />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-wider text-[#F7E29C] uppercase">
                Invite &amp; Save • PK Promo
              </span>
              <p className="text-sm font-extrabold text-white">
                {shareDiscountUnlocked ? '10% OFF Ready for 1st Booking!' : 'Invite New Friend • 10% OFF'}
              </p>
              <p className="text-[11px] text-blue-100">
                {shareMsg || 'Naye user ko link bhejein — pehli booking par 10% OFF!'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] px-4 py-2 text-xs font-extrabold text-[#050505] shadow-sm transition hover:-translate-y-0.5 active:scale-95"
          >
            <Share2 size={13} /> Share
          </button>
        </div>
      </section>

      {/* Our Barbers — 2 per row on Mobile & Desktop */}
      <section className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#163a7a] sm:text-xl">Our Barbers</h2>
          <Link to="/team" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline">
            View Profiles <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5">
          {staff.filter((m) => m.active).map((member) => (
            <StaffCard key={member.id} member={member} />
          ))}
        </div>
      </section>

      {/* Shop Location Map & Feedback to Admin */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <MapPin size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">{business.name} — Shop Location</h2>
              <p className="text-xs font-semibold text-[#1D4ED8]">Owner: PRAHLAD SEN</p>
              <p className="text-xs text-slate-600">
                {business.address} ({business.landmark})
              </p>
            </div>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-blue-100">
            <iframe
              title="PK Salon Location Map"
              src="https://www.google.com/maps?q=Turpura,+Bastar,+Chhattisgarh,+India&output=embed"
              className="h-52 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">Send Feedback to Admin</h2>
          <p className="mt-0.5 text-xs text-slate-500">Share your experience directly with PK Salon Admin.</p>

          {feedbackSent && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={16} /> Feedback sent to Admin! Thank you.
            </div>
          )}

          <div className="mt-3 flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600">Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)} className="p-0.5 text-amber-400 transition hover:scale-110">
                <Star size={18} fill={star <= rating ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your feedback for PK Salon..."
            className="mt-3 w-full rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />

          <button
            type="submit"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] via-[#1D4ED8] to-[#2563EB] py-3 text-xs font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98]"
          >
            <Send size={14} /> Submit Feedback
          </button>
        </form>
      </section>

      {/* Follow on Instagram Popup Modal (with Skip button) */}
      {showInstaPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-3xl border border-blue-100 bg-white p-6 text-center shadow-2xl">
            <button
              type="button"
              onClick={closeInstaPopup}
              aria-label="Close popup"
              className="absolute top-4 right-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>

            <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-1 shadow-lg">
              <img
                src={prahladPhoto}
                alt="Prahlad Sen Instagram Profile"
                className="h-full w-full rounded-full border-2 border-white object-cover object-top"
              />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">Follow Us on Instagram!</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Follow <strong>PRAHLAD SEN (@__.prahlad.__07)</strong> for fresh haircuts, beard styles &amp; PK Salon updates.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href="https://www.instagram.com/__.prahlad.__07/"
                target="_blank"
                rel="noreferrer"
                onClick={closeInstaPopup}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 py-3 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 active:scale-95"
              >
                <Instagram size={16} /> Follow on Instagram
              </a>
              <button
                type="button"
                onClick={closeInstaPopup}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Skip for Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
