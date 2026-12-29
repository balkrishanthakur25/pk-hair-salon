import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import {
  useSalon,
  normalizeIndianPhone,
  isValidIndianPhone,
} from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';
import PwaInstallAndUpdate from '../../components/common/PwaInstallAndUpdate';
import AuthCircularBackground from '../../components/common/AuthCircularBackground';

const ADMIN_PHONE = '9238790128';
const ADMIN_PASS = 'AMAN2026';

export default function CustomerLoginPage() {
  const {
    business,
    customerUser,
    adminUser,
    setCustomerUser,
    setAdminUser,
    triggerLoading,
    registerCustomerLogin,
    triggerVibration,
    checkCustomerPhoneExists,
    loginCustomerAccount,
    resetPasswordByPhone,
  } = useSalon();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialPhone =
    location.state?.phone || searchParams.get('phone') || '';

  const [phone, setPhone] = useState(initialPhone);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notFoundNotice, setNotFoundNotice] = useState('');
  const [resetInfo, setResetInfo] = useState(null);
  const [welcomeProfile, setWelcomeProfile] = useState(null);

  useEffect(() => {
    if (!welcomeProfile) return undefined;
    try {
      confetti({ particleCount: 110, spread: 80, origin: { y: 0.55 } });
    } catch {
      // ignore if canvas unavailable
    }
    triggerVibration([150, 70, 180]);
    const t = setTimeout(() => {
      navigate('/home');
    }, 3000);
    return () => clearTimeout(t);
  }, [welcomeProfile, navigate, triggerVibration]);

  useEffect(() => {
    let active = true;
    const cleanPhone = normalizeIndianPhone(phone);
    if (!isValidIndianPhone(cleanPhone) || cleanPhone === ADMIN_PHONE) {
      setNotFoundNotice('');
      return undefined;
    }

    const timer = setTimeout(async () => {
      const check = await checkCustomerPhoneExists(cleanPhone);
      if (!active) return;
      if (check.ok && !check.exists) {
        setNotFoundNotice('No account found. Please create your account.');
      } else {
        setNotFoundNotice('');
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [phone, checkCustomerPhoneExists]);

  if (adminUser.isLoggedIn && !welcomeProfile) {
    return <Navigate to="/admin" replace />;
  }
  if (customerUser.isLoggedIn && !welcomeProfile) {
    return <Navigate to="/home" replace />;
  }

  const goToSignupWithPhone = (cleanPhone) => {
    navigate(`/signup?phone=${encodeURIComponent(cleanPhone)}`, {
      state: {
        phone: cleanPhone,
        notice: 'No account found. Please create your account.',
      },
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setNotFoundNotice('');

    const cleanPhone = normalizeIndianPhone(phone);
    if (!isValidIndianPhone(cleanPhone)) {
      return setError('Please enter a valid 10-digit Indian mobile number (starting with 6-9).');
    }
    if (!password.trim()) {
      return setError('Please enter your password.');
    }

    if (cleanPhone === ADMIN_PHONE) {
      if (password !== ADMIN_PASS) {
        return setError('Incorrect password for Admin account.');
      }
      setAdminUser((prev) => ({
        ...prev,
        isLoggedIn: true,
        name: 'PK SALON ADMIN',
        phone: ADMIN_PHONE,
      }));
      triggerLoading('VERIFYING ADMIN ACCESS', 1550);
      navigate('/admin');
      return;
    }

    setSubmitting(true);
    const res = await loginCustomerAccount({ phone: cleanPhone, password });
    setSubmitting(false);

    if (!res.ok) {
      if (res.notFound) {
        setNotFoundNotice('No account found. Please create your account.');
        setTimeout(() => {
          goToSignupWithPhone(cleanPhone);
        }, 900);
        return;
      }
      setError(res.error);
      return;
    }

    setCustomerUser((prev) => ({
      ...prev,
      isLoggedIn: true,
      name: res.account.name,
      phone: res.account.phone,
      email: res.account.email || '',
      avatar: res.account.avatar,
    }));
    registerCustomerLogin({
      name: res.account.name,
      phone: res.account.phone,
      email: res.account.email || '',
      avatar: res.account.avatar,
    });

    setWelcomeProfile({
      name: res.account.name,
      phone: res.account.phone,
      avatar: res.account.avatar,
    });
  };

  if (welcomeProfile) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#050505] via-[#07152E] to-[#13357B] px-4 py-8 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.25)_0%,rgba(5,5,5,0)_70%)]"
        />
        <div className="pk-img-pop relative z-10 w-full max-w-sm overflow-hidden rounded-3xl border-2 border-[#D4AF37]/70 bg-[#050505]/95 p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          <div className="mx-auto flex items-center justify-center">
            <BrandLogo size="sm" showText={false} />
          </div>
          <p className="mt-2 text-[10px] font-bold tracking-[0.22em] text-[#D4AF37] uppercase">
            PK HAIR SALON • ROYAL PROFILE
          </p>

          <div className="mx-auto mt-4 h-28 w-28 overflow-hidden rounded-full border-4 border-[#D4AF37] bg-white p-1 shadow-[0_0_30px_rgba(212,175,55,0.38)]">
            <img
              src={welcomeProfile.avatar}
              alt={welcomeProfile.name}
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
            <CheckCircle2 size={13} /> Welcome Back
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-wide text-white">
            {welcomeProfile.name}
          </h1>
          <p className="mt-0.5 text-sm font-semibold text-[#F7E29C]">
            +91 {welcomeProfile.phone}
          </p>

          <div className="mt-3 rounded-2xl border border-[#D4AF37]/40 bg-white/5 px-3 py-2.5">
            <p className="text-sm font-extrabold text-[#F7E29C]">
              आपका हमारे सैलून में स्वागत है!
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Aapka hamare PK HAIR SALON me swagat hai!
            </p>
          </div>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] py-2.5 text-xs font-extrabold text-[#050505] shadow-md transition hover:opacity-95 active:scale-95"
            >
              Continue to Home <ArrowRight size={14} />
            </button>
            <PwaInstallAndUpdate />
          </div>
        </div>
      </div>
    );
  }

  const cleanPhonePreview = normalizeIndianPhone(phone);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
      <AuthCircularBackground />

      <div className="pk-img-pop relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-white via-[#F0F7FF] to-[#DBEAFE] p-6 shadow-2xl backdrop-blur-md sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" showText={false} />
          <h1 className="mt-3 text-2xl font-bold text-[#0f2d6b]">{business.name}</h1>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            Royal Luxury • Turpura, Bastar
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        {notFoundNotice && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-xs text-[#0f2d6b]">
            <p className="font-semibold">{notFoundNotice}</p>
            <button
              type="button"
              onClick={() => goToSignupWithPhone(cleanPhonePreview)}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#1D4ED8]"
            >
              <UserPlus size={13} /> Create Account →
            </button>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-phone" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Mobile Number
            </label>
            <div className="relative">
              <Phone
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]"
              />
              <input
                id="login-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your mobile number"
                className="h-11 w-full rounded-xl border border-blue-200/80 bg-white/95 pr-4 pl-10 text-base text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]"
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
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

            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  const res = resetPasswordByPhone(phone);
                  if (!res.ok) {
                    setResetInfo(null);
                    setError(res.error);
                  } else {
                    setResetInfo(res);
                    setPassword(res.password);
                  }
                }}
                className="text-xs font-semibold text-[#2563EB] transition hover:text-[#1D4ED8] hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            {resetInfo && (
              <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                New Password for <strong>{resetInfo.phone}</strong>:{' '}
                <span className="rounded bg-white px-2 py-0.5 font-mono font-extrabold text-[#0f2d6b] shadow-xs">
                  {resetInfo.password}
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] via-[#1D4ED8] to-[#2563EB] text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? 'Logging in...' : 'Login'} <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t border-blue-200/60 pt-4 text-xs text-slate-600 sm:flex-row">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <ShieldCheck size={13} className="text-[#2563EB]" /> Secure Token Access
          </span>
          <p>
            Don&apos;t have an account?{' '}
            <Link
              to={
                isValidIndianPhone(cleanPhonePreview)
                  ? `/signup?phone=${encodeURIComponent(cleanPhonePreview)}`
                  : '/signup'
              }
              state={
                isValidIndianPhone(cleanPhonePreview)
                  ? { phone: cleanPhonePreview }
                  : undefined
              }
              className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
