import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, X, CheckCircle2 } from 'lucide-react';
import BrandLogo from './BrandLogo';

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const standalone =
          window.matchMedia?.('(display-mode: standalone)')?.matches ||
          window.navigator?.standalone === true;
        if (standalone) {
          localStorage.setItem('pk_pwa_installed', 'true');
          return true;
        }
      }
      return localStorage.getItem('pk_pwa_installed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      try {
        localStorage.setItem('pk_pwa_installed', 'true');
      } catch {
        // ignore
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const promptInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice?.outcome === 'accepted') {
        setIsInstalled(true);
        try {
          localStorage.setItem('pk_pwa_installed', 'true');
        } catch {
          // ignore
        }
        return 'installed';
      }
      return 'dismissed';
    }
    return 'manual';
  };

  const markInstalled = () => {
    setIsInstalled(true);
    try {
      localStorage.setItem('pk_pwa_installed', 'true');
    } catch {
      // ignore
    }
  };

  return { deferredPrompt, isInstalled, promptInstall, markInstalled };
}

export default function PwaInstallAndUpdate() {
  const { isInstalled, promptInstall, markInstalled } = usePwaInstall();
  const [showInstallTip, setShowInstallTip] = useState(false);
  const [swRegistration, setSwRegistration] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    const onSwUpdate = (e) => {
      setSwRegistration(e.detail);
      setUpdateAvailable(true);
    };
    window.addEventListener('pk-sw-update', onSwUpdate);
    return () => window.removeEventListener('pk-sw-update', onSwUpdate);
  }, []);

  const handleInstallClick = async () => {
    const result = await promptInstall();
    if (result === 'manual') {
      setShowInstallTip(true);
    }
  };

  const handleApplyUpdate = () => {
    if (swRegistration?.waiting) {
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  };

  return (
    <>
      {/* App Update Banner (appears automatically when a new version is ready) */}
      {updateAvailable && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-300 bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-3.5 py-2.5 text-white shadow-md">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <RefreshCw size={15} className="animate-spin" />
            <span>New update available for PK HAIR SALON App!</span>
          </div>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F2859] shadow-sm transition hover:bg-blue-50 active:scale-95"
          >
            Update Now
          </button>
        </div>
      )}

      {/* Install App Button (automatically hides once installed) */}
      {!isInstalled && (
        <button
          type="button"
          onClick={handleInstallClick}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#07152E] py-2 text-xs font-bold text-[#F7E29C] transition hover:bg-[#0D2147] active:scale-95"
        >
          <Download size={13} className="text-[#D4AF37]" /> Install PK HAIR SALON
        </button>
      )}

      {showInstallTip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-[#D4AF37]/40 bg-white p-5 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" showText={false} />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">PK HAIR SALON</h3>
                  <p className="text-[11px] text-slate-500">Install Official App</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowInstallTip(false)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              To install <strong>PK HAIR SALON</strong> on Android, iPhone, or Laptop: tap your browser&apos;s <strong>Menu (⋮)</strong> or <strong>Share (↑)</strong> button and select <strong>&ldquo;Add to Home Screen&rdquo; / &ldquo;Install App&rdquo;</strong>.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  markInstalled();
                  setShowInstallTip(false);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] py-2.5 text-xs font-bold text-white"
              >
                <CheckCircle2 size={14} /> I Installed It (Hide Button)
              </button>
              <button
                type="button"
                onClick={() => setShowInstallTip(false)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
