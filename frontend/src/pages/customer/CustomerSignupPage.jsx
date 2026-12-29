import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSalon, generateAvatarFromName, normalizeIndianPhone, isValidIndianPhone } from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';
import AuthCircularBackground from '../../components/common/AuthCircularBackground';

export default function CustomerSignupPage() {
  const { setCustomerUser, registerCustomerLogin, setAccounts } = useSalon();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanPhone = normalizeIndianPhone(form.phone);
    if (!isValidIndianPhone(cleanPhone)) {
      return setError('Please enter a valid 10-digit Indian mobile number (starting with 6-9).');
    }
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    const generatedAvatar = generateAvatarFromName(form.fullName);
    setAccounts((prev) => ({
      ...prev,
      [cleanPhone]: {
        name: form.fullName.toUpperCase(),
        phone: cleanPhone,
        email: form.email,
        password: form.password,
        avatar: generatedAvatar,
      },
    }));
    setCustomerUser({
      isLoggedIn: true,
      name: form.fullName,
      phone: cleanPhone,
      email: form.email,
      avatar: generatedAvatar,
    });
    registerCustomerLogin({
      name: form.fullName,
      phone: cleanPhone,
      email: form.email,
      avatar: generatedAvatar,
    });
    navigate('/home');
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <AuthCircularBackground />

      <form
        onSubmit={handleSubmit}
        className="pk-img-pop relative z-10 w-full max-w-md rounded-3xl border border-white/70 bg-gradient-to-br from-white via-[#F0F7FF] to-[#DBEAFE] p-6 shadow-2xl backdrop-blur-md sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" showText={false} />
          <h1 className="mt-3 text-2xl font-bold text-[#0f2d6b]">Create Account</h1>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            PK Hair Salon • Turpura, Bastar
          </p>
        </div>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{error}</p>}

        <div className="mt-5 space-y-3.5">
          <input type="text" required placeholder="FULL NAME *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value.toUpperCase() })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm uppercase text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="tel" required placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="email" placeholder="Email Address (Optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="password" required placeholder="Password *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="password" required placeholder="Confirm Password *" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-[#0F2859] via-[#1D4ED8] to-[#2563EB] py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98]">
            Create Account
          </button>
        </div>
        <p className="mt-5 text-center text-xs text-slate-500">
          Already registered? <Link to="/" className="font-semibold text-[#2563EB] hover:underline">Login here</Link>
        </p>
      </form>
    </div>
  );
}
