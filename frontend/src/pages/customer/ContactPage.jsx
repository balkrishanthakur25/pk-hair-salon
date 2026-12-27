import React, { useState } from 'react';
import { MapPin, Send, CheckCircle2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function ContactPage() {
  const { business, addFeedback, customerUser } = useSalon();
  const [form, setForm] = useState({ name: customerUser.isLoggedIn ? customerUser.name : '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    addFeedback({
      customer: form.name.trim(),
      service: 'Contact Inquiry',
      rating: 5,
      comment: form.message.trim(),
    });
    setSubmitted(true);
    setForm((p) => ({ ...p, message: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#0f2d6b]">Shop Location &amp; Contact</h1>
        <p className="mt-1 text-xs text-slate-500">
          {business.address} ({business.landmark}) • Contact number is provided immediately upon booking confirmation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <MapPin size={20} className="text-[#6366F1]" />
            <h3 className="mt-2 text-sm font-bold text-slate-900">{business.name} Address</h3>
            <p className="mt-1 text-xs text-slate-600">{business.address}</p>
            <p className="text-xs font-semibold text-[#6366F1]">{business.landmark}</p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <iframe
              title="PK Salon Map"
              src="https://www.google.com/maps?q=Turpura,+Bastar,+Chhattisgarh,+India&output=embed"
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#163a7a]">Message / Feedback to Admin</h2>
          {submitted && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={16} /> Message sent to Admin!
            </div>
          )}
          <div className="mt-4 space-y-4">
            <input
              type="text"
              required
              placeholder="YOUR NAME *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })}
              className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm uppercase text-slate-900"
            />
            <textarea
              rows={4}
              required
              placeholder="Your Message or Feedback *"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-[#F8F9FB] px-4 py-3 text-sm text-slate-900"
            />
            <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#131519] py-3 text-sm font-semibold text-white hover:bg-slate-800">
              <Send size={15} /> Send to Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
