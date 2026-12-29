import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { ArrowRight, UserRound, Phone, Lock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useSalon, generateAvatarFromName, normalizeIndianPhone, isValidIndianPhone } from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';
import PwaInstallAndUpdate from '../../components/common/PwaInstallAndUpdate';

const ADMIN_PHONE = '9238790128';
const ADMIN_PASS = 'AMAN2026';

export default function CustomerLoginPage() {
  const {
    business, customerUser, adminUser, setCustomerUser, setAdminUser,
    triggerLoading, registerCustomerLogin, triggerVibration, accounts, setAccounts, resetPasswordByPhone
  } = useSalon();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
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
  }, [welcomeProfile, navigate]);

  if (adminUser.isLoggedIn && !welcomeProfile) {
    return <Navigate to="/admin" replace />;
  }
  if (customerUser.isLoggedIn && !welcomeProfile) {
    return <Navigate to="/home" replace />;
  }

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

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
        name: name.trim().toUpperCase() || 'PK SALON ADMIN',
        phone: ADMIN_PHONE,
      }));
      triggerLoading('VERIFYING ADMIN ACCESS', 1550);
      navigate('/admin');
      return;
    }

    const existingAcc = accounts?.[cleanPhone];
    if (existingAcc?.password && existingAcc.password !== password) {
      return setError('Incorrect password. Tap "Forgot Password?" below your number to generate a new password.');
    }

    const finalName = (name.trim() || existingAcc?.name || `CLIENT ${cleanPhone.slice(-4)}`).toUpperCase();
    const generatedAvatar = existingAcc?.avatar || generateAvatarFromName(`${finalName}-${cleanPhone}`);
    setAccounts((prev) => ({
      ...prev,
      [cleanPhone]: {
        name: finalName,
        phone: cleanPhone,
        password: existingAcc?.password || password,
        avatar: generatedAvatar,
      },
    }));
    setCustomerUser((prev) => ({
      ...prev,
      isLoggedIn: true,
      name: finalName,
      phone: cleanPhone,
      avatar: generatedAvatar,
    }));
    registerCustomerLogin({
      name: finalName,
      phone: cleanPhone,
      avatar: generatedAvatar,
    });

    // Show 3-second Royal Profile Welcome Card with Celebration Launcher & Hindi Welcome
    setWelcomeProfile({
      name: finalName,
      phone: cleanPhone,
      avatar: generatedAvatar,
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
            <CheckCircle2 size={13} /> Profile Created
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

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#050505] via-[#07152E] to-[#13357B] px-4 py-8">
      {/* Ambient Moving Royal Gold & Blue Glows */}
      <div
        aria-hidden="true"
        className="pk-orb-float pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.28)_0%,rgba(5,5,5,0)_70%)]"
      />
      <div
        aria-hidden="true"
        className="pk-orb-float pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.34)_0%,rgba(5,5,5,0)_70%)]"
      />

      <div className="pk-glow-border pk-img-pop relative z-10 w-full max-w-sm overflow-hidden rounded-3xl bg-white/95 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-md">
        {/* Top Royal Gold Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#9E7B1C] via-[#F7E29C] to-[#D4AF37]" />

        <div className="p-6 sm:p-8">
          {/* PK Hair Salon Royal Logo */}
          <div className="flex flex-col items-center text-center">
            <BrandLogo
              size="xl"
              showText={false}
              className="drop-shadow-[0_10px_24px_rgba(212,175,55,0.35)]"
            />
            <h1 className="mt-3 bg-gradient-to-r from-[#07152E] via-[#13357B] to-[#2563EB] bg-clip-text text-2xl font-extrabold tracking-tight text-transparent">
              {business.name}
            </h1>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#FFFDF5] px-3 py-0.5 text-[10px] font-bold tracking-[0.16em] text-[#9E7B1C] uppercase">
              Royal Luxury • Turpura, Bastar
            </span>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name</label>
              <div className="relative">
                <UserRound size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value.toUpperCase())}
                  placeholder="ENTER YOUR NAME"
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] py-2.5 pr-4 pl-10 text-base uppercase text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Phone Number *</label>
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
                  className="text-[11px] font-bold text-[#2563EB] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Phone size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit phone number"
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] py-2.5 pr-4 pl-10 text-base text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
                />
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

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Password *</label>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#2563EB]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFC] py-2.5 pr-4 pl-10 text-base text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15 focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#07152E] via-[#1D4ED8] to-[#2563EB] py-3 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98]"
            >
              Login &amp; Enter Salon <ArrowRight size={16} className="text-[#F7E29C]" />
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
              <ShieldCheck size={13} className="text-[#D4AF37]" /> Secure Token Access
            </span>
            <Link to="/signup" className="font-bold text-[#2563EB] hover:underline">
              Create Account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
