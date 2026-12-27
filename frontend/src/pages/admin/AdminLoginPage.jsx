import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Scissors } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function AdminLoginPage() {
  const { setAdminUser } = useSalon();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@pkhairsalon.in');
  const [password, setPassword] = useState('••••••••');
  const [remember, setRemember] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setAdminUser((prev) => ({ ...prev, isLoggedIn: true, email }));
    navigate('/admin');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg"
      >
        <div className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#131519] text-white">
            <Scissors size={20} />
          </div>
          <span className="text-xl font-bold text-slate-900">PK Salon Admin</span>
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-bold text-[#0f2d6b]">Sign In to Admin</h1>
          <p className="mt-1 text-xs text-slate-500">PK HAIR SALON • Admin Portal</p>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Admin Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Password *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm text-slate-900 focus:border-[#6366F1] focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="accent-[#6366F1]"
            />
            Remember Me
          </label>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#131519] py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Lock size={16} /> Login to Dashboard
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          <Link to="/" className="font-semibold text-[#6366F1] hover:underline">
            ← Back to Customer Login
          </Link>
        </p>
      </form>
    </div>
  );
}
