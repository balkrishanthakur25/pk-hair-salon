import React, { useEffect, useState } from 'react';
import Modal from './Modal';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  secondMessage = 'Final Confirmation: Ek baar delete/clear hone ke baad data wapas nahi aayega! Kya aap pakka delete karna chahte hain?',
  confirmLabel = 'Confirm',
  danger = false,
  doubleConfirm = false,
}) {
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (isOpen) setStep(1);
  }, [isOpen]);

  const handlePrimaryClick = () => {
    if (doubleConfirm && step === 1) {
      setStep(2);
      return;
    }
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={doubleConfirm && step === 2 ? `⚠️ Final Check (2/2) — ${title}` : doubleConfirm ? `${title} (1/2)` : title}
      maxWidth="max-w-md"
    >
      {doubleConfirm && step === 2 ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold leading-relaxed text-red-700">
          {secondMessage}
        </div>
      ) : (
        <p className="text-sm leading-relaxed text-slate-600">{message}</p>
      )}
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handlePrimaryClick}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${
            danger || (doubleConfirm && step === 2)
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-[#131519] hover:bg-slate-800'
          }`}
        >
          {doubleConfirm
            ? step === 1
              ? 'Yes, Continue (1/2)'
              : 'Yes, Delete Permanently (2/2)'
            : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
