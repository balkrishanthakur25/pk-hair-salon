import React, { useEffect, useState } from 'react';
import { Bell, Camera, CheckCircle2, HardDrive, Languages, MapPin, ShieldCheck, Smartphone } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import {
  getPermissionsStatus,
  requestAllAppPermissions,
  requestCameraPermission,
  requestLocationPermission,
  requestNotificationPermission,
  requestStoragePersistence,
} from '../../utils/appPermissions';

const STATUS_STYLE = {
  granted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  supported: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  prompt: 'bg-amber-50 text-amber-700 border-amber-200',
  default: 'bg-amber-50 text-amber-700 border-amber-200',
  denied: 'bg-red-50 text-red-600 border-red-200',
  unsupported: 'bg-slate-100 text-slate-500 border-slate-200',
};

const STATUS_LABEL = {
  granted: 'Allowed',
  supported: 'Ready',
  prompt: 'Ask / Tap Allow',
  default: 'Ask / Tap Allow',
  denied: 'Blocked in Browser',
  unsupported: 'Not Supported',
};

export default function AppPreferencesPanel() {
  const { lang, toggleLang } = useSalon();
  const [perms, setPerms] = useState({
    notifications: 'default',
    location: 'prompt',
    camera: 'prompt',
    storage: 'prompt',
    vibration: 'supported',
  });
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const status = await getPermissionsStatus();
    setPerms(status);
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleAllowAll = async () => {
    setBusy(true);
    const updated = await requestAllAppPermissions();
    setPerms(updated);
    setBusy(false);
  };

  const handleSingle = async (key) => {
    setBusy(true);
    if (key === 'notifications') await requestNotificationPermission();
    if (key === 'location') await requestLocationPermission();
    if (key === 'camera') await requestCameraPermission();
    if (key === 'storage') await requestStoragePersistence();
    await refresh();
    setBusy(false);
  };

  const items = [
    {
      key: 'notifications',
      label: 'Notifications & Turn Alerts',
      desc: '10-min before turn & booking status alerts',
      icon: Bell,
      canRequest: true,
    },
    {
      key: 'location',
      label: 'Location Access',
      desc: 'Shop directions & distance to PK Hair Salon',
      icon: MapPin,
      canRequest: true,
    },
    {
      key: 'camera',
      label: 'Camera & Photo Access',
      desc: 'Profile photo & QR upload/scan',
      icon: Camera,
      canRequest: true,
    },
    {
      key: 'storage',
      label: 'Permanent App Storage',
      desc: 'Keep tokens, profile & saved data safe on device',
      icon: HardDrive,
      canRequest: true,
    },
    {
      key: 'vibration',
      label: 'Vibration & Haptics',
      desc: 'Turn alert & notification bell vibration',
      icon: Smartphone,
      canRequest: false,
    },
  ];

  return (
    <div className="space-y-5 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
      {/* Language Setting (Moved from Navbar) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8]">
            <Languages size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#163a7a]">App Language</h2>
            <p className="text-xs text-slate-500">Switch between English and Hinglish across the app.</p>
          </div>
        </div>
        <div className="inline-flex rounded-xl border border-blue-200 bg-[#F8FAFF] p-1">
          <button
            type="button"
            onClick={() => lang !== 'en' && toggleLang()}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              lang === 'en' ? 'bg-[#0F2859] text-white shadow-xs' : 'text-slate-600 hover:text-[#0F2859]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => lang !== 'hi' && toggleLang()}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              lang === 'hi' ? 'bg-[#0F2859] text-white shadow-xs' : 'text-slate-600 hover:text-[#0F2859]'
            }`}
          >
            Hinglish (हिं)
          </button>
        </div>
      </div>

      {/* App Permissions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#163a7a]">App Permissions</h2>
            <p className="text-xs text-slate-500">
              Allow all usable permissions for reminders, gallery/camera &amp; directions.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleAllowAll}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95 disabled:opacity-60"
        >
          <CheckCircle2 size={14} /> {busy ? 'Requesting...' : 'Allow All Permissions'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = item.icon;
          const st = perms[item.key] || 'prompt';
          const isGranted = st === 'granted' || st === 'supported';
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3"
            >
              <div className="flex items-center gap-2.5">
                <Icon size={16} className="shrink-0 text-[#1D4ED8]" />
                <div>
                  <p className="text-xs font-bold text-slate-900">{item.label}</p>
                  <p className="text-[11px] text-slate-500">{item.desc}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    STATUS_STYLE[st] || STATUS_STYLE.prompt
                  }`}
                >
                  {STATUS_LABEL[st] || st}
                </span>
                {item.canRequest && !isGranted && st !== 'unsupported' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSingle(item.key)}
                    className="rounded-lg bg-[#0F2859] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    Allow
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
