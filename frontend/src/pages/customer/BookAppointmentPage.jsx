import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  Check, Calendar, ArrowRight, ArrowLeft,
  Download, Phone, AlertCircle, Bell, Sun, Sunset, Moon, Share2, MessageCircle, Printer, ImageDown, Copy, Upload, Smartphone, Send
} from 'lucide-react';
import { useSalon, isValidIndianPhone, normalizeIndianPhone } from '../../context/SalonContext';
import { TIME_SLOTS_45_MIN } from '../../data/bookings';
import { downloadTokenPng, saveTokenToGallery } from '../../utils/tokenDownload';
import TokenCard from '../../components/customer/TokenCard';
import defaultPaymentQr from '../../assets/pk-payment-qr.jpg';

const STEPS = ['Service', 'Staff', 'Date', 'Time', 'Details', 'Summary', 'Payment', 'Token'];
const ADMIN_WHATSAPP_NUMBER = '916268485404';
const DEFAULT_UPI_ID = '7974575860@ybl';
const ADVANCE_AMOUNT = 20;

const parseTimeToMinutes = (slot) => {
  const [time, period] = slot.split(' ');
  let [hours, minutes] = time.split(':').map(Number);
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
};

const getNext7Days = () => {
  const days = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const tag = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dayNum = d.getDate();
    const month = d.toLocaleDateString('en-IN', { month: 'short' });
    days.push({ iso, tag, dayNum, month });
  }
  return days;
};

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const {
    business, services, staff, bookings, addBooking, customerUser,
    canUseReferralDiscount, consumeReferralDiscount, triggerVibration, isSalonOpen: salonOpen, triggerLoading,
    customTokenQr, setPreviewImage
  } = useSalon();

  const todayStr = new Date().toISOString().slice(0, 10);
  const quickDates = useMemo(() => getNext7Days(), []);

  const initialServiceId = searchParams.get('service') || services[0]?.id || '';
  const initialStaffId = searchParams.get('staff') || staff[0]?.id || 'stf-1';
  const initialStep = Number(searchParams.get('step')) === 3 ? 3 : 1;

  const [step, setStep] = useState(initialStep);
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [staffId, setStaffId] = useState(initialStaffId);
  const [date, setDate] = useState(salonOpen ? todayStr : quickDates[1].iso);
  const [time, setTime] = useState('');
  const [customer, setCustomer] = useState({
    fullName: customerUser.isLoggedIn ? customerUser.name : '',
    phone: customerUser.isLoggedIn ? customerUser.phone : '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [paymentScreenshot, setPaymentScreenshot] = useState('');
  const [upiCopied, setUpiCopied] = useState(false);
  const [returnedFromUpi, setReturnedFromUpi] = useState(false);

  useEffect(() => {
    if (step !== 7) return undefined;
    const onReturn = () => {
      if (document.visibilityState === 'visible') {
        setReturnedFromUpi(true);
      }
    };
    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [step]);

  const selectedService = services.find((s) => s.id === serviceId) || services[0];
  const selectedStaff = staff.find((m) => m.id === staffId) || staff[0];
  const shareDiscountUnlocked = canUseReferralDiscount(customer.phone || customerUser.phone);
  const discountAmount = shareDiscountUnlocked ? Math.round(selectedService.price * 0.1) : 0;
  const finalPrice = Math.max(0, selectedService.price - discountAmount);

  const slotList = useMemo(() => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    return TIME_SLOTS_45_MIN.map((slot) => {
      const slotMinutes = parseTimeToMinutes(slot);
      const isPastToday = date === todayStr && slotMinutes <= currentMinutes;
      const closedToday = date === todayStr && !salonOpen;

      const existing = bookings.find(
        (b) =>
          b.staffId === staffId &&
          b.date === date &&
          b.time === slot &&
          b.status !== 'Cancelled'
      );

      const periodGroup =
        slotMinutes < 12 * 60 ? 'Morning' : slotMinutes < 17 * 60 ? 'Afternoon' : 'Evening';

      return {
        slot,
        periodGroup,
        disabled: isPastToday || closedToday || Boolean(existing),
        bookedBy: existing ? existing.customerName.split(' ')[0] : null,
        bookedToken: existing ? existing.tokenNumber : null,
      };
    });
  }, [bookings, staffId, date, todayStr, salonOpen]);

  const handleNext = () => {
    setError('');
    if (step === 1 && !serviceId) return setError('Please select a service.');
    if (step === 2 && !staffId) return setError('Please select PRAHLAD SEN or NIRMAL SEN.');
    if (step === 3) {
      if (!date || date < todayStr) return setError('Please choose today or a future date.');
      if (date === todayStr && !salonOpen) {
        return setError('Salon is currently closed (9:00 AM – 9:00 PM). Please select tomorrow or a future date.');
      }
    }
    if (step === 4 && !time) return setError('Please select an available 30-minute time slot.');
    if (step === 5) {
      if (!customer.fullName.trim() || !customer.phone.trim()) {
        return setError('Your Name and Phone Number are required.');
      }
      if (!isValidIndianPhone(customer.phone)) {
        return setError('Please enter a valid 10-digit Indian mobile number (starting with 6-9).');
      }
    }
    setStep((s) => Math.min(8, s + 1));
  };

  const activePaymentQr =
    customTokenQr?.mode === 'image' && customTokenQr.imageUrl
      ? customTokenQr.imageUrl
      : defaultPaymentQr;
  const rawUpi =
    customTokenQr?.mode === 'upi' && customTokenQr.upiId
      ? customTokenQr.upiId
      : DEFAULT_UPI_ID;
  const activeUpiId = rawUpi.replace(/^upi:\s*/i, '').trim() || DEFAULT_UPI_ID;
  const upiPayHref = `upi://pay?pa=${encodeURIComponent(activeUpiId)}&pn=${encodeURIComponent('PK HAIR SALON')}&am=${ADVANCE_AMOUNT}&cu=INR&tn=${encodeURIComponent(`Advance ₹20 Token - ${customer.fullName || 'Client'}`)}`;

  const handleScreenshotUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size <= 0) {
      setError('Please upload a valid payment screenshot image (PNG/JPG).');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPaymentScreenshot(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProceedToPayment = () => {
    setError('');
    const conflict = bookings.find(
      (b) => b.staffId === staffId && b.date === date && b.time === time && b.status !== 'Cancelled'
    );
    if (conflict) {
      setError(`This slot was just booked by ${conflict.customerName.split(' ')[0]}. Please pick another time.`);
      setStep(4);
      return;
    }
    setStep(7);
  };

  const handleCompleteAdvanceBooking = (channel) => {
    if (!paymentScreenshot) {
      setError('Please upload your Advance Payment screenshot first to generate your Token.');
      return;
    }
    const conflict = bookings.find(
      (b) => b.staffId === staffId && b.date === date && b.time === time && b.status !== 'Cancelled'
    );
    if (conflict) {
      setError(`This slot was just booked by ${conflict.customerName.split(' ')[0]}. Please pick another time.`);
      setStep(4);
      return;
    }

    const created = addBooking({
      customerName: customer.fullName.trim(),
      customerPhone: normalizeIndianPhone(customer.phone),
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      staffId: selectedStaff.id,
      staffName: selectedStaff.name,
      date,
      time,
      duration: selectedService.duration || 40,
      price: finalPrice,
      advancePaid: ADVANCE_AMOUNT,
      remainingAmount: Math.max(0, finalPrice - ADVANCE_AMOUNT),
      notes: customer.notes.trim(),
      paymentMethod: 'UPI Advance',
      paymentStatus: channel === 'whatsapp' ? 'Advance ₹20 Paid (WhatsApp)' : 'Advance ₹20 Paid (Web)',
      paymentScreenshot,
      paymentChannel: channel === 'whatsapp' ? 'WhatsApp (6268485404)' : 'Web Dashboard',
    });

    if (channel === 'whatsapp') {
      const msg =
        `*PK HAIR SALON — ADVANCE PAYMENT (₹${ADVANCE_AMOUNT})*%0A` +
        `Booking ID: ${created.id}%0A` +
        `Token: #${created.tokenNumber}%0A` +
        `Name: ${created.customerName}%0A` +
        `Phone: ${created.customerPhone}%0A` +
        `Service: ${created.serviceName} (30 min)%0A` +
        `Barber: ${created.staffName}%0A` +
        `Date & Time: ${created.date} at ${created.time}%0A` +
        `Total Service Price: ₹${created.price}%0A` +
        `Advance Paid: ₹${ADVANCE_AMOUNT}%0A` +
        `Remaining at Salon: ₹${Math.max(0, created.price - ADVANCE_AMOUNT)}%0A` +
        `UPI ID: ${activeUpiId}%0A` +
        `(Payment screenshot attached & also sent to Admin Dashboard)`;
      window.open(`https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
    }

    if (shareDiscountUnlocked) {
      consumeReferralDiscount(customer.phone || customerUser.phone);
    }
    setConfirmedBooking(created);
    triggerLoading('GENERATING ROYAL TOKEN', 1250);
    setStep(8);

    // Celebration Launcher + Phone Vibration
    triggerVibration([150, 80, 180]);
    try {
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
    } catch {
      // ignore if canvas unavailable
    }
  };

  const renderSlotGroup = (title, Icon, groupName) => {
    const items = slotList.filter((s) => s.periodGroup === groupName);
    return (
      <div key={groupName} className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-600 uppercase">
          <Icon size={15} className="text-[#2563EB]" />
          <span>{title}</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {items.map(({ slot, disabled, bookedBy, bookedToken }) => {
            const isSelected = time === slot;
            return (
              <div
                key={slot}
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-disabled={disabled}
                onClick={() => {
                  if (disabled) return;
                  setError('');
                  if (isSelected) {
                    setStep(5);
                  } else {
                    setTime(slot);
                  }
                }}
                onKeyDown={(e) => {
                  if (disabled) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setError('');
                    if (isSelected) setStep(5);
                    else setTime(slot);
                  }
                }}
                className={`relative rounded-2xl border p-3 text-left transition-all duration-200 ${
                  bookedBy
                    ? 'cursor-not-allowed border-red-200 bg-red-50/80 text-red-700'
                    : disabled
                    ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                    : isSelected
                    ? 'cursor-pointer border-[#1D4ED8] bg-gradient-to-r from-[#0F2859] to-[#2563EB] text-white shadow-md scale-[1.02]'
                    : 'cursor-pointer border-blue-100 bg-gradient-to-b from-white to-[#F8FAFF] text-slate-800 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold">{slot}</span>
                  {isSelected ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setError('');
                        setTime(slot);
                        setStep(5);
                      }}
                      className="inline-flex items-center gap-0.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] px-2 py-0.5 text-[10px] font-extrabold text-[#050505] shadow-xs active:scale-95"
                    >
                      Book <ArrowRight size={10} />
                    </button>
                  ) : !disabled ? (
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  ) : null}
                </div>
                    <p className={`mt-1 truncate text-[11px] font-medium ${isSelected ? 'text-blue-100' : bookedBy ? 'text-red-600' : 'text-slate-500'}`}>
                  {bookedBy
                    ? `Booked: ${bookedBy} (#${bookedToken})`
                    : disabled
                    ? 'Unavailable'
                    : `Token #${TIME_SLOTS_45_MIN.indexOf(slot) + 1} • ${selectedService.duration === 60 ? '1 hr' : `${selectedService.duration || 40}m`}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {!salonOpen && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          <AlertCircle size={18} className="shrink-0" />
          <span>Salon is Closed right now (9:00 AM – 9:00 PM). Same-day booking is closed; select tomorrow or an upcoming date.</span>
        </div>
      )}

      {/* Compact Candle / Progress Stepper */}
      <div className="rounded-2xl border border-blue-100 bg-white px-4 py-3.5 shadow-sm sm:px-5 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-[#0f2d6b] sm:text-xl">Book Appointment</h1>
            <p className="text-[11px] text-slate-500">
              {STEPS[step - 1]} • 30 mins/person (1:00–1:30 PM Lunch)
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-extrabold text-[#1D4ED8]">
            Step {step} / {STEPS.length}
          </span>
        </div>

        {/* Candle Progress Bar */}
        <div className="mt-3">
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0F2859] via-[#2563EB] to-[#D4AF37] transition-all duration-300"
              style={{ width: `${Math.round((step / STEPS.length) * 100)}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between px-0.5">
            {STEPS.map((label, idx) => {
              const num = idx + 1;
              const active = step === num;
              const done = step > num;
              return (
                <span
                  key={label}
                  className={`text-[9.5px] font-semibold transition sm:text-[10.5px] ${
                    done
                      ? 'text-emerald-600'
                      : active
                      ? 'font-extrabold text-[#1D4ED8]'
                      : 'text-slate-400'
                  }`}
                >
                  <span className="sm:hidden">{num}</span>
                  <span className="hidden sm:inline">{label}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
          {error}
        </div>
      )}

      {/* Main Step Card */}
      <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
        {/* Step 1: 2 Cards Per Row on Mobile, 3-4 on Desktop */}
        {step === 1 && (
          <div>
            <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">Step 1: Select Service</h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Kisi bhi service par tap karein aur seedha <strong>Book</strong> dabayein.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {services.filter((s) => s.active).map((svc) => {
                const isSelected = serviceId === svc.id;
                return (
                  <div
                    key={svc.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setServiceId(svc.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setServiceId(svc.id);
                      }
                    }}
                    className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 ${
                      isSelected
                        ? 'border-[#2563EB] bg-gradient-to-b from-[#EFF6FF] to-white shadow-md ring-2 ring-blue-500/20'
                        : 'border-blue-100 bg-white hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="relative h-24 w-full overflow-hidden bg-slate-100 sm:h-32">
                      <img src={svc.image} alt={svc.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                      {isSelected && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setServiceId(svc.id);
                            setStep(2);
                          }}
                          className="absolute inset-0 flex items-center justify-center bg-[#07152E]/55 backdrop-blur-[1px] transition hover:bg-[#07152E]/65"
                        >
                          <span className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] px-3.5 py-1.5 text-xs font-extrabold text-[#050505] shadow-lg">
                            Book Now <ArrowRight size={13} />
                          </span>
                        </button>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <p className="line-clamp-2 text-xs font-bold text-slate-900 sm:text-sm">{svc.name}</p>
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
                        <span className="text-sm font-extrabold text-[#1D4ED8] sm:text-base">₹{svc.price}</span>
                        {isSelected ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setServiceId(svc.id);
                              setStep(2);
                            }}
                            className="rounded-lg bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-2.5 py-1 text-[10px] font-extrabold text-white shadow-xs active:scale-95"
                          >
                            Book →
                          </button>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-400">Tap</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Select Staff (PRAHLAD SEN & NIRMAL SEN) */}
        {step === 2 && (
          <div>
            <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">Step 2: Select Staff</h2>
            <p className="mt-1 text-xs text-slate-500">Choose your barber to view their booked &amp; free 30-min slots.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
              {staff.filter((m) => m.active).map((member, idx) => {
                const isSelected = staffId === member.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setStaffId(member.id);
                      setTime('');
                    }}
                    className={`flex flex-col items-center gap-3 rounded-2xl border p-3.5 text-center transition-all duration-200 sm:flex-row sm:p-4 sm:text-left ${
                      isSelected
                        ? 'border-[#2563EB] bg-gradient-to-br from-[#EFF6FF] to-white shadow-md ring-2 ring-blue-500/20'
                        : 'border-blue-100 bg-white hover:-translate-y-0.5 hover:border-blue-300'
                    }`}
                  >
                    <img src={member.image} alt={member.name} className="h-20 w-20 shrink-0 rounded-2xl object-cover object-top shadow-xs sm:h-16 sm:w-16" />
                    <div>
                      <span className="text-[10px] font-bold text-[#2563EB]">STAFF #{idx + 1}</span>
                      <p className="text-sm font-bold text-slate-900 sm:text-base">{member.name}</p>
                      <p className="text-[11px] text-slate-500">{member.position}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Interactive Visual Date Cards + Custom Date Input */}
        {step === 3 && (
          <div>
            <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">Step 3: Select Date</h2>
            <p className="mt-1 text-xs text-slate-500">Tap a date below or pick another upcoming date.</p>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-7">
              {quickDates.map((d) => {
                const closedToday = d.iso === todayStr && !salonOpen;
                const isSelected = date === d.iso;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    disabled={closedToday}
                    onClick={() => {
                      setDate(d.iso);
                      setTime('');
                    }}
                    className={`flex flex-col items-center justify-center rounded-2xl border py-3 px-2 transition-all duration-200 ${
                      closedToday
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                        : isSelected
                        ? 'border-[#1D4ED8] bg-gradient-to-b from-[#0F2859] to-[#2563EB] text-white shadow-md scale-[1.03]'
                        : 'border-blue-100 bg-gradient-to-b from-white to-[#F8FAFF] text-slate-800 hover:-translate-y-0.5 hover:border-blue-300'
                    }`}
                  >
                    <span className={`text-[10px] font-semibold uppercase ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                      {closedToday ? 'Closed' : d.tag}
                    </span>
                    <span className="mt-1 text-xl font-extrabold">{d.dayNum}</span>
                    <span className={`text-[11px] font-medium ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                      {d.month}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-blue-100 bg-[#F8FAFF] p-3.5">
              <Calendar size={16} className="text-[#2563EB]" />
              <span className="text-xs font-semibold text-slate-700">Or pick custom date:</span>
              <input
                type="date"
                min={todayStr}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTime('');
                }}
                className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 4: Categorized Time Slots (Morning, Afternoon, Evening) */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">
                Step 4: Select Time (30 Min / Person • 1:00–1:30 PM Lunch) — {selectedStaff.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Green dot = Available • Red = Already booked (shows customer name &amp; token)
              </p>
            </div>

            {renderSlotGroup('Morning (9:00 AM – 12:00 PM)', Sun, 'Morning')}
            {renderSlotGroup('Afternoon (12:00 PM – 5:00 PM)', Sunset, 'Afternoon')}
            {renderSlotGroup('Evening (5:00 PM – 9:00 PM)', Moon, 'Evening')}
          </div>
        )}

        {/* Step 5: Details */}
        {step === 5 && (
          <div>
            <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">Step 5: Your Details</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="FULL NAME *"
                value={customer.fullName}
                onChange={(e) => setCustomer({ ...customer, fullName: e.target.value.toUpperCase() })}
                className="rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm uppercase text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              <input
                type="tel"
                placeholder="10-Digit Phone Number *"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              <textarea
                rows={3}
                placeholder="Notes (Optional)"
                value={customer.notes}
                onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                className="rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none sm:col-span-2"
              />
            </div>
          </div>
        )}

        {/* Step 6: Clean & Clear Booking Summary */}
        {step === 6 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">Step 6: Booking Summary</h2>
              <p className="text-xs text-slate-500">Apni booking details aur ₹20 advance payment check karein.</p>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4 text-xs sm:grid-cols-2 sm:p-5">
              <div className="rounded-xl bg-white p-3 shadow-xs">
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Service</span>
                <p className="mt-0.5 text-sm font-extrabold text-[#0f2d6b]">{selectedService.name}</p>
                <p className="text-[11px] text-slate-500">
                  Lagbhag {selectedService.duration === 60 ? '1 Hour (60 min)' : `${selectedService.duration || 40} min`}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-xs">
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Barber &amp; Time</span>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900">{selectedStaff.name}</p>
                <p className="text-[11px] font-semibold text-[#1D4ED8]">{date} • {time}</p>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-xs sm:col-span-2">
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Customer</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{customer.fullName} • {customer.phone}</p>
              </div>
            </div>

            {/* Crystal-Clear Payment Breakdown */}
            <div className="rounded-2xl border border-blue-200 bg-white p-4 shadow-xs space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Service Price ({selectedService.name})</span>
                <span className="font-bold text-slate-900">₹{selectedService.price}</span>
              </div>
              {shareDiscountUnlocked && (
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-600">
                  <span>Share Discount (10% OFF)</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-sm font-extrabold text-slate-900">
                <span>Total Bill</span>
                <span>₹{finalPrice}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
                  <span className="block text-[10px] font-bold text-emerald-700 uppercase">Abhi Pay Karein (Advance)</span>
                  <span className="mt-0.5 block text-xl font-black text-emerald-700">₹{ADVANCE_AMOUNT}</span>
                </div>
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-center">
                  <span className="block text-[10px] font-bold text-[#1D4ED8] uppercase">Salon Me Baaki Dein</span>
                  <span className="mt-0.5 block text-xl font-black text-[#0f2d6b]">₹{Math.max(0, finalPrice - ADVANCE_AMOUNT)}</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Step 7: Advance Payment QR & Screenshot */}
        {step === 7 && (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-base font-bold text-[#163a7a] sm:text-lg">
                Step 7: Advance Payment (₹{ADVANCE_AMOUNT} Zaroori)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                QR scan karein ya PhonePe/UPI se <strong>₹{ADVANCE_AMOUNT} advance</strong> pay karein (baaki <strong>₹{Math.max(0, finalPrice - ADVANCE_AMOUNT)}</strong> salon me dein), aur payment screenshot upload karke apna VIP Token paayein.
              </p>
            </div>

            {/* Full Uncropped QR Code Card */}
            <div className="mx-auto max-w-sm overflow-hidden rounded-3xl border-2 border-[#D4AF37]/80 bg-[#0B0F17] p-4 text-center text-white shadow-xl">
              <img
                src={activePaymentQr}
                alt="PK Hair Salon Advance Payment QR"
                className="mx-auto max-h-[360px] w-full rounded-2xl object-contain bg-[#11151E]"
              />

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={upiPayHref}
                  className="relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#5F259F] via-[#7C3AED] to-[#6D28D9] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_0_24px_rgba(124,58,237,0.65)] ring-1 ring-purple-300/60 transition hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(167,139,250,0.85)] active:scale-95"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1 rounded-xl bg-gradient-to-r from-purple-400/20 via-white/25 to-purple-400/20 blur-xs"
                  />
                  <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[13px] font-black text-[#5F259F] shadow-xs">
                    पे
                  </span>
                  <span className="relative z-10">Pay ₹{ADVANCE_AMOUNT}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(activeUpiId);
                    setUpiCopied(true);
                    setTimeout(() => setUpiCopied(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D4AF37]/60 bg-white/10 px-3 py-2.5 text-xs font-bold text-[#F7E29C] hover:bg-white/15"
                >
                  <Copy size={13} /> {upiCopied ? 'Copied!' : activeUpiId}
                </button>
              </div>

              <a
                href={activePaymentQr}
                download="PK-Hair-Salon-Payment-QR.jpg"
                className="mt-2 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-blue-300 hover:underline"
              >
                <Download size={12} /> Download QR Image
              </a>
            </div>

            {/* Payment Screenshot Upload Box */}
            <div className="mx-auto max-w-md rounded-2xl border border-blue-200 bg-[#F8FAFF] p-4">
              {returnedFromUpi && !paymentScreenshot && (
                <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                  Payment ho gaya? Niche apna payment screenshot upload karein aur Token paayein!
                </div>
              )}
              <label className="block text-xs font-bold text-[#0f2d6b]">
                Upload Payment Screenshot *
              </label>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Screenshot bhejne ke baad hi aapka VIP Token generate hoga.
              </p>

              <label className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-300 bg-white p-4 text-center transition hover:border-[#2563EB]">
                {paymentScreenshot ? (
                  <>
                    <img
                      src={paymentScreenshot}
                      alt="Uploaded payment screenshot"
                      className="max-h-40 rounded-xl border border-slate-200 object-contain"
                    />
                    <span className="text-[11px] font-bold text-emerald-600">
                      Screenshot attached! Tap to change
                    </span>
                  </>
                ) : (
                  <>
                    <Upload size={22} className="text-[#2563EB]" />
                    <span className="text-xs font-bold text-slate-700">
                      Tap to Select Payment Screenshot
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleScreenshotUpload}
                  className="hidden"
                />
              </label>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCompleteAdvanceBooking('whatsapp')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-2.5 py-3 text-[11px] font-extrabold text-white shadow-md transition hover:bg-[#1ebe5d] active:scale-95 sm:text-xs"
                >
                  <MessageCircle size={15} className="shrink-0" />
                  <span>WhatsApp (6268485404) &amp; Token</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCompleteAdvanceBooking('web')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-2.5 py-3 text-[11px] font-extrabold text-white shadow-md transition hover:opacity-95 active:scale-95 sm:text-xs"
                >
                  <Send size={14} className="shrink-0" />
                  <span>Web Admin &amp; Token</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 8: Token Card */}
        {step === 8 && confirmedBooking && (
          <div className="py-2 text-center">
            <div className="mx-auto mb-4 flex max-w-sm items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
              <Bell size={14} className="shrink-0" />
              <span>SMS Reminder will be sent 10 minutes before your turn.</span>
            </div>

            <TokenCard booking={confirmedBooking} />

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => downloadTokenPng(confirmedBooking, customTokenQr)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
              >
                <Download size={15} /> Download Token (PNG)
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `PK Salon Booking Token #${confirmedBooking.tokenNumber}\nName: ${confirmedBooking.customerName}\nService: ${confirmedBooking.serviceName}\nBarber: ${confirmedBooking.staffName}\nDate: ${confirmedBooking.date} at ${confirmedBooking.time}\nTotal: ₹${confirmedBooking.price}\nLocation: Turpura, Bastar (Near Ram Mandir)`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1ebe5d] active:scale-95"
              >
                <MessageCircle size={15} /> Share on WhatsApp
              </a>
              {confirmedBooking.paymentScreenshot && (
                <button
                  type="button"
                  onClick={() => setPreviewImage(confirmedBooking.paymentScreenshot)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37] bg-[#07152E] px-4 py-2.5 text-xs font-semibold text-[#F7E29C] shadow-md transition hover:opacity-95"
                >
                  <ImageDown size={15} /> View Payment Screenshot
                </button>
              )}
              <Link to="/home" className="rounded-xl border border-blue-200 bg-white px-5 py-2.5 text-xs font-semibold text-[#1D4ED8] transition hover:bg-blue-50">
                Back to Home
              </Link>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {step < 8 && (
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
            >
              <ArrowLeft size={14} /> Previous
            </button>
            {step < 6 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-6 py-2.5 text-xs font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
              >
                Continue <ArrowRight size={14} />
              </button>
            ) : step === 6 ? (
              <button
                type="button"
                onClick={handleProceedToPayment}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-2.5 text-xs font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
              >
                <Check size={14} /> Confirm &amp; Pay Advance
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
