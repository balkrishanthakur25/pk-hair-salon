import React, { useState } from 'react';
import { Bell, Eye, Image as ImageIcon, Trash2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function AdminNotificationsPage() {
  const { notifications, setNotifications, setPreviewImage } = useSalon();
  const [confirmClear, setConfirmClear] = useState(false);

  const dismissNotification = (n) => {
    if (n.screenshot) {
      setPreviewImage(n.screenshot);
    }
    setNotifications((prev) => prev.filter((item) => item.id !== n.id));
  };

  const deleteNotification = (e, id) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setNotifications([]);
    setConfirmClear(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Notifications</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Click any notification to view &amp; remove it, or use Clear All to delete all messages.
          </p>
        </div>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              confirmClear
                ? 'bg-red-600 text-white shadow-md hover:bg-red-700'
                : 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
            }`}
          >
            <Trash2 size={15} /> {confirmClear ? 'Confirm Clear All' : 'Clear All'}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
          <Bell size={28} className="mx-auto text-slate-300" />
          <p className="mt-2 text-sm font-bold text-slate-700">No pending notifications</p>
          <p className="mt-1 text-xs text-slate-400">
            Viewed or cleared notifications are automatically removed.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => dismissNotification(n)}
              className="flex cursor-pointer flex-wrap items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-[#EEF2FF]/50 p-5 shadow-sm transition hover:border-indigo-400 hover:bg-[#EEF2FF]/80"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#6366F1]">
                  {n.screenshot ? <ImageIcon size={17} /> : <Bell size={17} />}
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#6366F1] uppercase">{n.type}</span>
                  <p className="text-sm font-bold text-slate-900">{n.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{n.message}</p>

                  {n.screenshot && (
                    <div className="mt-3 flex items-center gap-3">
                      <img
                        src={n.screenshot}
                        alt="Payment Screenshot"
                        className="h-20 w-16 rounded-xl border border-indigo-200 object-cover shadow-xs"
                      />
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2859] px-3 py-1.5 text-xs font-bold text-white shadow-xs">
                        <Eye size={13} /> Click to View &amp; Dismiss
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-[11px] text-slate-400">{n.time}</span>
                <button
                  type="button"
                  onClick={(e) => deleteNotification(e, n.id)}
                  aria-label="Delete notification"
                  className="rounded-lg border border-red-200 bg-white p-1.5 text-red-500 transition hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
