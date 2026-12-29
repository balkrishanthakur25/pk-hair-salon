import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSalon, generateAvatarFromName, normalizeIndianPhone, isValidIndianPhone } from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';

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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0A193A] via-[#1D4ED8] to-[#EFF6FF] p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-white/60 bg-white/95 p-8 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col items-center">
          <BrandLogo size="lg" showText={false} />
          <h1 className="mt-3 text-2xl font-bold text-[#0f2d6b]">Create Account</h1>
        </div>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{error}</p>}

        <div className="mt-5 space-y-3.5">
          <input type="text" required placeholder="FULL NAME *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value.toUpperCase() })} className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm uppercase text-slate-900 focus:border-[#2563EB] focus:outline-none" />
          <input type="tel" required placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none" />
          <input type="email" placeholder="Email Address (Optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none" />
          <input type="password" required placeholder="Password *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none" />
          <input type="password" required placeholder="Confirm Password *" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none" />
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
