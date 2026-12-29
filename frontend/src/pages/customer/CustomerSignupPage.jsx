import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSalon, generateAvatarFromName } from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';
import AuthCircularBackground from '../../components/common/AuthCircularBackground';

export default function CustomerSignupPage() {
  const { setCustomerUser, registerCustomerLogin, registerCustomerAccount } = useSalon();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 4) return setError('Password must be at least 4 characters.');
    if (form.password !== form.confirm) return setError('Passwords do not match.');

    setSubmitting(true);
    const generatedAvatar = generateAvatarFromName(form.fullName);
    const res = await registerCustomerAccount({
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      password: form.password,
      avatar: generatedAvatar,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setCustomerUser({
      isLoggedIn: true,
      name: res.account.name,
      phone: res.account.phone,
      email: res.account.email,
      avatar: res.account.avatar,
    });
    registerCustomerLogin({
      name: res.account.name,
      phone: res.account.phone,
      email: res.account.email,
      avatar: res.account.avatar,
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
        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
            <p>{error}</p>
            {error.toLowerCase().includes('already registered') && (
              <Link to="/login" className="mt-1 inline-block font-bold text-[#2563EB] underline">
                Go to Login →
              </Link>
            )}
          </div>
        )}

        <div className="mt-5 space-y-3.5">
          <input type="text" required placeholder="FULL NAME *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value.toUpperCase() })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm uppercase text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="tel" required placeholder="Mobile Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="email" placeholder="Email Address (Optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="password" required placeholder="Password *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <input type="password" required placeholder="Confirm Password *" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="w-full rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none" />
          <button type="submit" disabled={submitting} className="w-full rounded-xl bg-gradient-to-r from-[#0F2859] via-[#1D4ED8] to-[#2563EB] py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] disabled:opacity-60">
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </div>
        <p className="mt-5 text-center text-xs text-slate-500">
          Already registered? <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">Login here</Link>
        </p>
      </form>
    </div>
  );
}
