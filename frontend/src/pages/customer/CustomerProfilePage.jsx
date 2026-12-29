import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Calendar, Camera, ChevronDown, ChevronUp, LogOut, Save, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { useSalon, generateAvatarFromName } from '../../context/SalonContext';
import AppPreferencesPanel from '../../components/common/AppPreferencesPanel';

export default function CustomerProfilePage() {
  const { customerUser, setCustomerUser, bookings } = useSalon();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: customerUser.name,
    phone: customerUser.phone,
    email: customerUser.email,
    avatar: customerUser.avatar || generateAvatarFromName(customerUser.name),
  });
  const [saved, setSaved] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, avatar: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updatedAvatar = form.avatar?.startsWith('data:image/svg')
      ? generateAvatarFromName(form.name)
      : form.avatar;
    setCustomerUser((prev) => ({ ...prev, ...form, avatar: updatedAvatar }));
    setForm((prev) => ({ ...prev, avatar: updatedAvatar }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const myVisits = bookings.filter(
    (b) =>
      b.status !== 'Cancelled' &&
      ((customerUser.phone && b.customerPhone === customerUser.phone) ||
        (customerUser.name && b.customerName.toLowerCase() === customerUser.name.toLowerCase()))
  ).length;
  const loyaltyProgress = myVisits % 5;
  const loyaltyPercent = Math.min(100, (loyaltyProgress / 5) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Modern Profile Cover & Header Card */}
      <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">
        <div className="h-24 bg-gradient-to-r from-[#07152E] via-[#13357B] to-[#2563EB] sm:h-28" />
        <div className="px-5 pb-5 sm:px-7">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={form.avatar}
                  alt={customerUser.name}
                  className="h-24 w-24 rounded-full border-4 border-white bg-white object-cover shadow-md"
                />
                <label
                  title="Change Profile Photo"
                  className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#0F2859] text-white shadow-sm transition hover:bg-[#1D4ED8]"
                >
                  <Camera size={14} />
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
              <div className="pb-1">
                <h1 className="text-xl font-extrabold text-[#0f2d6b] sm:text-2xl">{customerUser.name}</h1>
                <p className="text-xs font-medium text-slate-500">
                  +91 {customerUser.phone || 'Guest'} {customerUser.email ? `• ${customerUser.email}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/my-appointments"
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-[#F8FAFF] px-4 py-2 text-xs font-bold text-[#0F2859] transition hover:bg-blue-50"
              >
                <Calendar size={14} className="text-[#2563EB]" /> My Appointments
              </Link>
              <button
                type="button"
                onClick={() => {
                  setCustomerUser((p) => ({ ...p, isLoggedIn: false }));
                  navigate('/login');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          </div>

          {/* Compact Loyalty Strip */}
          <div className="mt-5 rounded-2xl border border-blue-100 bg-gradient-to-r from-[#F8FAFF] via-white to-amber-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F2859] text-[#F7E29C]">
                  <Award size={18} />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#0f2d6b]">
                    {myVisits} Total Visits • {loyaltyProgress}/5 Toward Reward
                  </p>
                  <p className="text-[11px] text-slate-500">5th Visit = Free Beard Trim / 15% OFF</p>
                </div>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
                VIP Loyalty
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0F2859] via-[#2563EB] to-[#D4AF37] transition-all duration-500"
                style={{ width: `${Math.max(10, loyaltyPercent)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Personal Information Form */}
      <form onSubmit={handleSave} className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8]">
              <UserRound size={17} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#163a7a]">Personal Information</h2>
              <p className="text-[11px] text-slate-500">Update your name, mobile number, or email.</p>
            </div>
          </div>
          {saved && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              Saved!
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">Full Name</label>
            <input
              type="text"
              placeholder="YOUR NAME"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold uppercase text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">Mobile Number</label>
            <input
              type="tel"
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-slate-600">Email Address (Optional)</label>
            <input
              type="email"
              placeholder="example@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95"
        >
          <Save size={14} /> Save Profile
        </button>
      </form>

      {/* Clean Collapsible Settings & Permissions Card */}
      <div className="overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setShowPrefs((p) => !p)}
          className="flex w-full items-center justify-between gap-3 p-5 text-left transition hover:bg-[#F8FAFF]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8]">
              <Settings size={17} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#163a7a]">App Settings &amp; Permissions</h2>
              <p className="text-[11px] text-slate-500">
                Manage English / Hinglish language &amp; app permissions.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D4ED8]">
            <ShieldCheck size={14} />
            {showPrefs ? 'Hide' : 'Manage'}
            {showPrefs ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>

        {showPrefs && (
          <div className="border-t border-slate-100 p-4 sm:p-5">
            <AppPreferencesPanel />
          </div>
        )}
      </div>
    </div>
  );
}
