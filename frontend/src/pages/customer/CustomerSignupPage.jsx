import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { UserRound, Phone, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { useSalon, generateAvatarFromName, normalizeIndianPhone, isValidIndianPhone } from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';
import AuthCircularBackground from '../../components/common/AuthCircularBackground';

export default function CustomerSignupPage() {
  const { customerUser, adminUser, setCustomerUser, registerCustomerLogin, registerCustomerAccount } = useSalon();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const prefilledPhone = location.state?.phone || searchParams.get('phone') || '';
  const initialNotice = location.state?.notice || '';

  const [form, setForm] = useState({
    fullName: '',
    phone: prefilledPhone,
    email: '',
    password: '',
    confirm: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(initialNotice);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (prefilledPhone) {
      setForm((prev) => (prev.phone ? prev : { ...prev, phone: prefilledPhone }));
    }
    if (initialNotice) {
      setNotice(initialNotice);
    }
  }, [prefilledPhone, initialNotice]);

  if (adminUser.isLoggedIn) {
    return <Navigate to="/admin" replace />;
  }
  if (customerUser.isLoggedIn) {
    return <Navigate to="/home" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (form.fullName.trim().length < 2) {
      return setError('Please enter your full name.');
    }
    if (!isValidIndianPhone(normalizeIndianPhone(form.phone))) {
      return setError('Please enter a valid 10-digit Indian mobile number (starting with 6-9).');
    }
    if (form.password.length < 4) {
      return setError('Password must be at least 4 characters.');
    }
    if (form.password !== form.confirm) {
      return setError('Passwords do not match.');
    }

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

  const cleanPhonePreview = normalizeIndianPhone(form.phone);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
      <AuthCircularBackground />

      <form
        onSubmit={handleSubmit}
        className="pk-img-pop relative z-10 w-full max-w-md rounded-3xl border border-white/80 bg-gradient-to-br from-white via-[#F0F7FF] to-[#DBEAFE] p-6 shadow-2xl backdrop-blur-md sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" showText={false} />
          <h1 className="mt-3 text-2xl font-bold text-[#0f2d6b]">Create Account</h1>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            PK Hair Salon • Turpura, Bastar
          </p>
        </div>

        {notice && !error && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-[#0f2d6b]">
            {notice}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
            <p>{error}</p>
            {error.toLowerCase().includes('already registered') && (
              <Link
                to={
                  isValidIndianPhone(cleanPhonePreview)
                    ? `/login?phone=${encodeURIComponent(cleanPhonePreview)}`
                    : '/login'
                }
                state={isValidIndianPhone(cleanPhonePreview) ? { phone: cleanPhonePreview } : undefined}
                className="mt-1.5 inline-block font-bold text-[#2563EB] underline"
              >
                Go to Login →
              </Link>
            )}
          </div>
        )}

        <div className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="signup-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Full Name *
            </label>
            <div className="relative">
              <UserRound
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]"
              />
              <input
                id="signup-name"
                type="text"
                required
                placeholder="ENTER YOUR FULL NAME"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value.toUpperCase() })}
                className="h-11 w-full rounded-xl border border-blue-200/80 bg-white/95 pr-4 pl-10 text-base uppercase text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-phone" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Mobile Number *
            </label>
            <div className="relative">
              <Phone
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]"
              />
              <input
                id="signup-phone"
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-11 w-full rounded-xl border border-blue-200/80 bg-white/95 pr-4 pl-10 text-base text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email Address <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]"
              />
              <input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-11 w-full rounded-xl border border-blue-200/80 bg-white/95 pr-4 pl-10 text-base text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Password *
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]"
              />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Create a password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="h-11 w-full rounded-xl border border-blue-200/80 bg-white/95 pr-11 pl-10 text-base text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-blue-50 hover:text-[#2563EB] focus:outline-none"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Confirm Password *
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]"
              />
              <input
                id="signup-confirm"
                type={showConfirm ? 'text' : 'password'}
                required
                placeholder="Confirm your password"
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                className="h-11 w-full rounded-xl border border-blue-200/80 bg-white/95 pr-11 pl-10 text-base text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:bg-blue-50 hover:text-[#2563EB] focus:outline-none"
              >
                {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] via-[#1D4ED8] to-[#2563EB] text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? 'Creating Account...' : 'Create Account'} <ArrowRight size={16} />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t border-blue-200/60 pt-4 text-xs text-slate-600 sm:flex-row">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <ShieldCheck size={13} className="text-[#2563EB]" /> 1 Account Per Number
          </span>
          <p>
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
