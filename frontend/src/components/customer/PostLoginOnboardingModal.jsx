import React, { useEffect, useState } from 'react';
import { Bell, Camera, CheckCircle2, Download, HardDrive, Instagram, MapPin, ShieldCheck, Smartphone, ArrowRight } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { usePwaInstall } from '../common/PwaInstallAndUpdate';
import { requestAllAppPermissions } from '../../utils/appPermissions';

export default function PostLoginOnboardingModal({ onComplete }) {
  const { isInstalled, promptInstall, markInstalled } = usePwaInstall();
  const [step, setStep] = useState(() => (isInstalled ? 2 : 1));
  const [showManualTip, setShowManualTip] = useState(false);
  const [permBusy, setPermBusy] = useState(false);

  useEffect(() => {
    if (step === 1 && isInstalled) {
      setStep(2);
    }
  }, [isInstalled, step]);

  const finishOnboarding = () => {
    try {
      localStorage.setItem('pk_onboarding_done', 'true');
      localStorage.setItem('pk_insta_popup_seen', 'true');
      localStorage.setItem('pk_permissions_prompted', 'true');
    } catch {
      // ignore storage errors
    }
    onComplete?.();
  };

  const handleInstall = async () => {
    const res = await promptInstall();
    if (res === 'installed') {
      setStep(2);
    } else if (res === 'manual') {
      setShowManualTip(true);
    }
  };

  const handleAllowAllPermissions = async () => {
    setPermBusy(true);
    await requestAllAppPermissions();
    setPermBusy(false);
    finishOnboarding();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="pk-img-pop relative w-full max-w-sm overflow-hidden rounded-3xl border-2 border-[#D4AF37]/60 bg-white p-5 text-center shadow-2xl sm:p-6">
        {/* Step Progress Dots */}
        <div className="mb-4 flex items-center justify-center gap-2">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-2 rounded-full transition-all ${
                step === n ? 'w-7 bg-[#0F2859]' : step > n ? 'w-2.5 bg-emerald-500' : 'w-2.5 bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* STEP 1: INSTALL APP */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="mx-auto flex justify-center">
              <BrandLogo size="md" showText={false} />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-widest text-[#1D4ED8] uppercase">Step 1 of 3 • App Install</p>
              <h2 className="mt-1 text-xl font-extrabold text-[#0f2d6b]">Install PK HAIR SALON</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Install the app on your phone or laptop for faster booking, live token alerts &amp; instant access.
              </p>
            </div>

            {showManualTip && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-3 text-left text-[11px] text-slate-700">
                Tap browser <strong>Menu (⋮)</strong> or <strong>Share (↑)</strong> and choose{' '}
                <strong>&ldquo;Add to Home Screen&rdquo; / &ldquo;Install App&rdquo;</strong>.
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#07152E] via-[#13357B] to-[#2563EB] py-3 text-xs font-extrabold text-white shadow-md transition hover:opacity-95 active:scale-95"
              >
                <Download size={15} /> Install App Now
              </button>
              {showManualTip && (
                <button
                  type="button"
                  onClick={() => {
                    markInstalled();
                    setStep(2);
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
                >
                  <CheckCircle2 size={14} /> Installed! Next Step
                </button>
              )}
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Skip for Now
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: FOLLOW INSTAGRAM */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="mx-auto h-20 w-20 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-1 shadow-lg">
              <img
                src="/images/staff/stylist-1.png"
                alt="Prahlad Sen Instagram Profile"
                className="h-full w-full rounded-full border-2 border-white object-cover object-top"
              />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-widest text-pink-600 uppercase">Step 2 of 3 • Instagram</p>
              <h2 className="mt-1 text-xl font-extrabold text-[#0f2d6b]">Follow Us on Instagram</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Follow <strong>PRAHLAD SEN (@__.prahlad.__07)</strong> for fresh haircuts, fades &amp; salon updates.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <a
                href="https://www.instagram.com/__.prahlad.__07/"
                target="_blank"
                rel="noreferrer"
                onClick={() => setStep(3)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 py-3 text-xs font-extrabold text-white shadow-md transition hover:opacity-95 active:scale-95"
              >
                <Instagram size={16} /> Follow @__.prahlad.__07
              </a>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Already Followed / Next <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: ALLOW ALL APP PERMISSIONS */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F2859] to-[#2563EB] text-[#F7E29C] shadow-lg">
              <ShieldCheck size={30} />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-widest text-[#1D4ED8] uppercase">Step 3 of 3 • Permissions</p>
              <h2 className="mt-1 text-xl font-extrabold text-[#0f2d6b]">Allow App Permissions</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Allow permissions so you get 10-min turn alerts, gallery token saving, camera upload &amp; salon directions.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-left text-[11px]">
              <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 font-semibold text-slate-700">
                <Bell size={14} className="text-[#2563EB]" /> Notifications
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 font-semibold text-slate-700">
                <MapPin size={14} className="text-[#2563EB]" /> Location
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 font-semibold text-slate-700">
                <Camera size={14} className="text-[#2563EB]" /> Camera / Photos
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 font-semibold text-slate-700">
                <HardDrive size={14} className="text-[#2563EB]" /> App Storage
              </div>
              <div className="col-span-2 flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 font-semibold text-slate-700">
                <Smartphone size={14} className="text-[#2563EB]" /> Vibration &amp; Turn Alert Sound
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={permBusy}
                onClick={handleAllowAllPermissions}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] py-3 text-xs font-extrabold text-white shadow-md transition hover:opacity-95 active:scale-95 disabled:opacity-60"
              >
                <CheckCircle2 size={15} /> {permBusy ? 'Allowing Permissions...' : 'Allow All & Open Home'}
              </button>
              <button
                type="button"
                onClick={finishOnboarding}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Skip &amp; Open Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
