import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Calendar, Save, Upload, Award } from 'lucide-react';
import { useSalon, generateAvatarFromName } from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';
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

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setForm((prev) => ({ ...prev, avatar: url }));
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <BrandLogo size="sm" showText={false} />
          <img
            src={form.avatar}
            alt={customerUser.name}
            className="h-14 w-14 rounded-full border border-slate-200 object-cover"
          />
          <div>
            <h1 className="text-xl font-bold text-[#0f2d6b]">{customerUser.name}</h1>
            <p className="text-xs text-slate-500">{customerUser.phone || 'Guest'} {customerUser.email ? `• ${customerUser.email}` : ''}</p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <Link to="/my-appointments" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700">
            <Calendar size={14} className="text-[#6366F1]" /> My Appointments
          </Link>
          <button
            type="button"
            onClick={() => { setCustomerUser((p) => ({ ...p, isLoggedIn: false })); navigate('/'); }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-4 py-2 text-xs font-semibold text-red-600"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      {/* PK Salon Loyalty Card */}
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-[#0F2859] via-[#13357B] to-[#2563EB] p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Award size={20} className="text-amber-300" />
            </div>
            <div>
              <p className="text-xs font-bold tracking-wider text-blue-200 uppercase">PK Salon Loyalty</p>
              <h2 className="text-base font-extrabold">{myVisits} Total Visits • {loyaltyProgress}/5 Toward Reward</h2>
            </div>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
            5th Visit = Free Beard Trim / 15% OFF
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300 transition-all duration-500"
            style={{ width: `${Math.max(10, loyaltyPercent)}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#163a7a]">Edit Profile &amp; Photo</h2>
        {saved && <p className="mt-2 text-xs font-semibold text-emerald-600">Profile updated!</p>}

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <img src={form.avatar} alt="Avatar preview" className="h-16 w-16 rounded-full border border-slate-200 object-cover" />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
            <Upload size={14} className="text-[#6366F1]" /> Upload Custom Photo
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input type="text" placeholder="YOUR NAME" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })} className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm uppercase text-slate-900" />
          <input type="tel" placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm text-slate-900" />
          <input type="email" placeholder="Email (Optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm text-slate-900 sm:col-span-2" />
        </div>
        <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#131519] px-5 py-2.5 text-xs font-semibold text-white">
          <Save size={15} /> Save Changes
        </button>
      </form>

      <AppPreferencesPanel />
    </div>
  );
}
