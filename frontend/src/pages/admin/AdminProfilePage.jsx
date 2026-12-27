import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, LogOut } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import BrandLogo from '../../components/common/BrandLogo';

export default function AdminProfilePage() {
  const { adminUser, setAdminUser } = useSalon();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: adminUser.name, email: adminUser.email, newPassword: '' });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setAdminUser((prev) => ({ ...prev, name: form.name, email: form.email }));
    setForm((prev) => ({ ...prev, newPassword: '' }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <BrandLogo size="md" showText={false} />
          <div>
            <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Admin Profile</h1>
            <p className="mt-0.5 text-xs text-slate-500">Manage administrator account details.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setAdminUser((prev) => ({ ...prev, isLoggedIn: false }));
            navigate('/admin/login');
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
        >
          <LogOut size={15} /> Logout
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        {saved && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">Admin profile updated successfully.</p>}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Admin Name</label>
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Change Password</label>
          <input type="password" placeholder="Enter new password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
        </div>
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#131519] px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          <Save size={16} /> Update Profile
        </button>
      </form>
    </div>
  );
}
