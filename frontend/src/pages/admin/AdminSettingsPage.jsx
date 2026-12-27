import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Save, QrCode, Upload, RotateCcw } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import AppPreferencesPanel from '../../components/common/AppPreferencesPanel';

export default function AdminSettingsPage() {
  const { business, setBusiness, shopMode, setShopMode, isSalonOpen, customTokenQr, setCustomTokenQr } = useSalon();
  const [form, setForm] = useState(business);
  const [saved, setSaved] = useState(false);
  const [upiInput, setUpiInput] = useState(customTokenQr?.upiId || '');
  const [qrLabel, setQrLabel] = useState(customTokenQr?.label || 'Scan & Pay / Verify');
  const [qrPreview, setQrPreview] = useState('');
  const [qrSavedMsg, setQrSavedMsg] = useState('');

  useEffect(() => {
    if (customTokenQr?.mode === 'image' && customTokenQr.imageUrl) {
      setQrPreview(customTokenQr.imageUrl);
      return;
    }
    if (customTokenQr?.mode === 'upi' && customTokenQr.upiId) {
      QRCode.toDataURL(`upi://pay?pa=${encodeURIComponent(customTokenQr.upiId)}&pn=PK%20HAIR%20SALON&cu=INR`, {
        width: 140,
        margin: 1,
      }).then(setQrPreview).catch(() => setQrPreview(''));
      return;
    }
    setQrPreview('');
  }, [customTokenQr]);

  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomTokenQr({
        mode: 'image',
        imageUrl: String(reader.result || ''),
        upiId: '',
        label: qrLabel.trim() || 'Scan QR at salon desk',
      });
      setQrSavedMsg('Custom QR Image saved! It will appear on all Token Cards.');
      setTimeout(() => setQrSavedMsg(''), 3500);
    };
    reader.readAsDataURL(file);
  };

  const handleUpiQrSave = (e) => {
    e.preventDefault();
    if (!upiInput.trim()) return;
    setCustomTokenQr({
      mode: 'upi',
      imageUrl: '',
      upiId: upiInput.trim(),
      label: qrLabel.trim() || 'Scan & Pay (UPI)',
    });
    setQrSavedMsg('UPI QR Code saved! It will appear on all Token Cards.');
    setTimeout(() => setQrSavedMsg(''), 3500);
  };

  const handleResetQr = () => {
    setCustomTokenQr({ mode: 'auto', imageUrl: '', upiId: '', label: 'Scan QR at salon desk' });
    setUpiInput('');
    setQrSavedMsg('Reset to automatic booking verification QR.');
    setTimeout(() => setQrSavedMsg(''), 3000);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setBusiness(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Website Settings</h1>
        <p className="mt-0.5 text-xs text-slate-500">Control Shop Open/Closed status &amp; edit PK Salon business details.</p>
      </div>

      {/* Shop Open / Closed ON-OFF Control */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#163a7a]">Shop Open / Closed Control</h2>
            <p className="text-xs text-slate-500">
              Currently showing as <strong className={isSalonOpen ? 'text-emerald-600' : 'text-red-600'}>{isSalonOpen ? 'OPEN' : 'CLOSED'}</strong> on customer website.
            </p>
          </div>
          <div className="flex gap-2">
            {[
              { id: 'open', label: 'Turn ON (Open)', activeClass: 'bg-emerald-600 text-white' },
              { id: 'closed', label: 'Turn OFF (Closed)', activeClass: 'bg-red-600 text-white' },
              { id: 'auto', label: 'Auto (9 AM–9 PM)', activeClass: 'bg-[#2563EB] text-white' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setShopMode(opt.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  shopMode === opt.id ? opt.activeClass : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Custom Token QR Code Control */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#07152E] text-[#D4AF37]">
              <QrCode size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#163a7a]">Custom Token QR Code</h2>
              <p className="text-xs text-slate-500">
                Upload your own Shop / UPI QR image or enter your UPI ID to show on every customer Token Card.
              </p>
            </div>
          </div>
          {customTokenQr?.mode !== 'auto' && (
            <button
              type="button"
              onClick={handleResetQr}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw size={13} /> Use Default QR
            </button>
          )}
        </div>

        {qrSavedMsg && (
          <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
            {qrSavedMsg}
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D4AF37]/70 bg-[#050505] p-4 text-center text-white">
            {qrPreview ? (
              <div className="h-32 w-32 overflow-hidden rounded-xl border-2 border-[#D4AF37] bg-white p-1">
                <img
                  src={qrPreview}
                  alt="Active Token QR"
                  style={{
                    transform: `translate(${customTokenQr?.offsetX || 0}%, ${customTokenQr?.offsetY || 0}%) scale(${customTokenQr?.zoom || 1})`,
                  }}
                  className="h-full w-full object-contain transition-transform duration-150"
                />
              </div>
            ) : (
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#D4AF37]">
                <QrCode size={34} />
                <span className="mt-1 text-[10px] text-slate-300">Auto Booking QR</span>
              </div>
            )}
            <span className="mt-2 text-[10px] font-semibold text-[#F5E6B3]">
              {customTokenQr?.mode === 'image'
                ? 'Active: Uploaded QR'
                : customTokenQr?.mode === 'upi'
                ? `Active: ${customTokenQr.upiId}`
                : 'Active: Auto Booking QR'}
            </span>
          </div>

          <div className="space-y-3 sm:col-span-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">QR Caption on Token</label>
              <input
                type="text"
                value={qrLabel}
                onChange={(e) => {
                  const val = e.target.value;
                  setQrLabel(val);
                  setCustomTokenQr((prev) => ({ ...prev, label: val }));
                }}
                placeholder="e.g. Scan & Pay / Verify"
                className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 py-2 text-xs text-slate-900"
              />
            </div>

            {/* QR Zoom & Position Fix Controls */}
            <div className="rounded-xl border border-blue-100 bg-[#F8FAFC] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700">Fix QR Zoom &amp; Position</span>
                <button
                  type="button"
                  onClick={() =>
                    setCustomTokenQr((prev) => ({ ...prev, zoom: 1, offsetX: 0, offsetY: 0 }))
                  }
                  className="text-[10px] font-bold text-[#2563EB] hover:underline"
                >
                  Reset Fit (1x)
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="text-[10px] font-semibold text-slate-600">
                  Zoom ({Number(customTokenQr?.zoom || 1).toFixed(2)}x)
                  <input
                    type="range"
                    min="1"
                    max="2.5"
                    step="0.05"
                    value={customTokenQr?.zoom || 1}
                    onChange={(e) =>
                      setCustomTokenQr((prev) => ({ ...prev, zoom: Number(e.target.value) }))
                    }
                    className="mt-1 w-full accent-[#2563EB]"
                  />
                </label>
                <label className="text-[10px] font-semibold text-slate-600">
                  Left / Right ({customTokenQr?.offsetX || 0}%)
                  <input
                    type="range"
                    min="-40"
                    max="40"
                    step="1"
                    value={customTokenQr?.offsetX || 0}
                    onChange={(e) =>
                      setCustomTokenQr((prev) => ({ ...prev, offsetX: Number(e.target.value) }))
                    }
                    className="mt-1 w-full accent-[#2563EB]"
                  />
                </label>
                <label className="text-[10px] font-semibold text-slate-600">
                  Up / Down ({customTokenQr?.offsetY || 0}%)
                  <input
                    type="range"
                    min="-40"
                    max="40"
                    step="1"
                    value={customTokenQr?.offsetY || 0}
                    onChange={(e) =>
                      setCustomTokenQr((prev) => ({ ...prev, offsetY: Number(e.target.value) }))
                    }
                    className="mt-1 w-full accent-[#2563EB]"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#07152E] to-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-xs">
                <Upload size={14} /> Upload QR Image
                <input type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
              </label>
            </div>

            <form onSubmit={handleUpiQrSave} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={upiInput}
                onChange={(e) => setUpiInput(e.target.value)}
                placeholder="Or enter UPI ID (e.g. 9238790128@ybl)"
                className="flex-1 rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 py-2 text-xs text-slate-900"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#050505] px-4 py-2 text-xs font-bold text-[#D4AF37] border border-[#D4AF37]/50"
              >
                Save UPI QR
              </button>
            </form>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        {saved && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">Settings updated across frontend state.</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Business Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Business Type</label>
            <input type="text" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Contact Number</label>
            <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Opening Hours</label>
            <input type="text" value={form.openingHours} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Address</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Landmark</label>
            <input type="text" value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Currency</label>
            <input type="text" value={form.currencyCode} onChange={(e) => setForm({ ...form, currencyCode: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-2.5 text-sm text-slate-900" />
          </div>
        </div>
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#131519] px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          <Save size={16} /> Save Business Settings
        </button>
      </form>

      <AppPreferencesPanel />
    </div>
  );
}
