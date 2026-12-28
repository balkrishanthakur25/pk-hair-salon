import React from 'react';
import { Bell, CheckCheck, Eye, Image as ImageIcon } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function AdminNotificationsPage() {
  const { notifications, setNotifications, setPreviewImage } = useSalon();

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const toggleRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Notifications</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Booking alerts, advance payment screenshots, cancellations, and customer inquiries.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EEF2FF] px-4 py-2 text-xs font-semibold text-[#4F46E5] hover:bg-indigo-100"
        >
          <CheckCheck size={15} /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => toggleRead(n.id)}
            className={`flex cursor-pointer flex-wrap items-start justify-between gap-4 rounded-2xl border p-5 shadow-sm transition ${
              n.read ? 'border-slate-200/80 bg-white' : 'border-indigo-300 bg-[#EEF2FF]/60'
            }`}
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
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImage(n.screenshot);
                      }}
                      className="h-20 w-16 cursor-zoom-in rounded-xl border border-indigo-200 object-cover shadow-xs transition hover:scale-105"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImage(n.screenshot);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2859] px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#1D4ED8]"
                    >
                      <Eye size={13} /> View Payment Screenshot
                    </button>
                  </div>
                )}
              </div>
            </div>
            <span className="shrink-0 text-[11px] text-slate-400">{n.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
