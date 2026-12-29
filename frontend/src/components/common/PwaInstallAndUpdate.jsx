import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, X, CheckCircle2 } from 'lucide-react';
import BrandLogo from './BrandLogo';

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__pkDeferredInstallPrompt || null : null
  );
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
    const onInstallReady = () => {
      setDeferredPrompt(window.__pkDeferredInstallPrompt || null);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('pk-install-ready', onInstallReady);
    window.addEventListener('pk-app-installed', onInstalled);
    return () => {
      window.removeEventListener('pk-install-ready', onInstallReady);
      window.removeEventListener('pk-app-installed', onInstalled);
    };
  }, []);

  const promptInstall = async () => {
    const promptEvent = deferredPrompt || (typeof window !== 'undefined' ? window.__pkDeferredInstallPrompt : null);
    if (promptEvent) {
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      window.__pkDeferredInstallPrompt = null;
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

export default function PwaInstallAndUpdate({ variant = 'sidebar' }) {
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
    } else {
      window.location.reload();
    }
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
        variant === 'banner' ? (
          <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-r from-[#07152E] via-[#0F2859] to-[#1D4ED8] px-3.5 py-2.5 text-white shadow-sm">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" showText={false} />
              <div className="text-left">
                <p className="text-xs font-extrabold text-[#F7E29C]">Install PK HAIR SALON App</p>
                <p className="text-[11px] text-blue-100">Fast booking, VIP tokens &amp; turn alerts</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F2C76B] px-3.5 py-1.5 text-xs font-extrabold text-[#050505] shadow-sm transition hover:opacity-95 active:scale-95"
            >
              <Download size={13} /> Install Now
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleInstallClick}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#07152E] py-2 text-xs font-bold text-[#F7E29C] transition hover:bg-[#0D2147] active:scale-95"
          >
            <Download size={13} className="text-[#D4AF37]" /> Install PK HAIR SALON
          </button>
        )
      )}

      {showInstallTip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="pk-img-pop w-full max-w-sm rounded-3xl border border-[#D4AF37]/40 bg-white p-5 text-slate-900 shadow-2xl">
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
