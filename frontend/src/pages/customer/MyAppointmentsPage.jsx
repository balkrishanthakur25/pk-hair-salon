import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Phone, MessageCircle, Calendar, Clock, History, ImageDown } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import AppointmentCard from '../../components/customer/AppointmentCard';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { downloadTokenPng, saveTokenToGallery } from '../../utils/tokenDownload';
import TokenCard from '../../components/customer/TokenCard';

export default function MyAppointmentsPage() {
  const { bookings, updateBookingStatus, business, customTokenQr, t } = useSalon();
  const navigate = useNavigate();
  const [tab, setTab] = useState('today');
  const [selected, setSelected] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const todayIso = new Date().toISOString().slice(0, 10);

  // Today's active tokens shown in front
  const todayTokens = bookings.filter(
    (b) => b.date === todayIso && (b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'In Progress')
  );
  // Tomorrow / Advance bookings shown in Red on next tab
  const tomorrowTokens = bookings.filter(
    (b) => b.date > todayIso && (b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'In Progress')
  );
  // Past-date or completed/cancelled saved by date on the same page
  const historyTokens = bookings.filter(
    (b) => b.date < todayIso || b.status === 'Completed' || b.status === 'Cancelled'
  );

  const buildWhatsAppShareUrl = (b) => {
    const text = `PK HAIR SALON Token #${b.tokenNumber}%0AName: ${b.customerName}%0AService: ${b.serviceName}%0ABarber: ${b.staffName}%0ADate: ${b.date} at ${b.time}%0ATotal: ₹${b.price}%0ALocation: Turpura, Bastar (Near Ram Mandir)`;
    return `https://wa.me/?text=${text}`;
  };

  const activeItems =
    tab === 'today' ? todayTokens : tab === 'tomorrow' ? tomorrowTokens : historyTokens;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">
          {t('My Tokens & Appointments', 'Mere Tokens aur Appointments')}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {t(
            "Today's live tokens appear first, tomorrow/advance bookings in Red, and older tokens saved by date.",
            'Aaj ke tokens samne dikhenge, kal/advance bookings Red me, aur purane tokens date ke saath save rahenge.'
          )}
        </p>

        {/* Side-by-side Category Switcher */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setTab('today')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              tab === 'today'
                ? 'bg-gradient-to-r from-[#07152E] to-[#2563EB] text-white shadow-sm'
                : 'border border-blue-100 bg-[#F8FAFC] text-slate-700 hover:bg-blue-50'
            }`}
          >
            <Clock size={14} /> Today ({todayTokens.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('tomorrow')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              tab === 'tomorrow'
                ? 'bg-red-600 text-white shadow-sm'
                : 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            <Calendar size={14} /> Tomorrow ({tomorrowTokens.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              tab === 'history'
                ? 'bg-[#0F1E36] text-[#F7E29C] shadow-sm'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <History size={14} /> Saved ({historyTokens.length})
          </button>
        </div>
      </div>

      {/* Side-by-Side Token Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {activeItems.length ? (
          activeItems.map((b) => (
            <AppointmentCard
              key={b.id}
              booking={b}
              onView={setSelected}
              onCancel={setCancelTarget}
              onRebook={(item) => navigate(`/book?service=${item.serviceId}&staff=${item.staffId}&step=3`)}
            />
          ))
        ) : (
          <div className="sm:col-span-2">
            <EmptyState
              title={
                tab === 'today'
                  ? 'No tokens booked for today'
                  : tab === 'tomorrow'
                  ? 'No advance / tomorrow bookings'
                  : 'No saved date history yet'
              }
              description={
                tab === 'today'
                  ? 'All tokens for today are available. Book your 30-min slot anytime!'
                  : 'Bookings for this section will appear here with date & time.'
              }
            />
          </div>
        )}
      </div>

      <Modal isOpen={Boolean(selected)} onClose={() => setSelected(null)} title={`Token #${selected?.tokenNumber || ''} (Click to Flip QR)`}>
        {selected && (
          <div className="space-y-4">
            <TokenCard booking={selected} />
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => downloadTokenPng(selected, customTokenQr)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F1E36] px-3 py-2.5 text-xs font-semibold text-white"
              >
                <Download size={14} /> Download Token
              </button>
              <button
                type="button"
                onClick={() => saveTokenToGallery(selected, customTokenQr)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37] bg-[#07152E] px-3 py-2.5 text-xs font-semibold text-[#F7E29C]"
              >
                <ImageDown size={14} /> Save to Gallery
              </button>
              <a
                href={buildWhatsAppShareUrl(selected)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] py-2.5 text-xs font-semibold text-white"
              >
                <MessageCircle size={14} /> WhatsApp Token
              </a>
              <a
                href={`tel:${business.phone}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white"
              >
                <Phone size={14} /> Call: {business.phone}
              </a>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => updateBookingStatus(cancelTarget.id, 'Cancelled')}
        title="Cancel Appointment"
        message={`Are you sure you want to cancel Token #${cancelTarget?.tokenNumber}?`}
        confirmLabel="Yes, Cancel"
        danger
      />
    </div>
  );
}
