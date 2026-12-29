import React, { useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const QUICK_TOPICS = [
  {
    id: 'book',
    q: 'Token book kaise karein?',
    a: '1️⃣ "Book Appointment" par jayein.\n2️⃣ Service chunein aur "Book Now" dabayein.\n3️⃣ Barber (Prahlad Sen / Nirmal Sen), Date aur Time chunein.\n4️⃣ Apna naam-number bharein.\n5️⃣ ₹20 Advance PhonePe/QR se pay karke screenshot upload karein — aapka VIP Token turant ban jayega!',
    link: { to: '/book', label: 'Abhi Book Karein →' },
  },
  {
    id: 'payment',
    q: '₹20 Advance Payment kaise karein?',
    a: 'Booking Summary ke baad Step 7 par QR code dikhega. Aap PhonePe button ("पे Pay ₹20") se pay kar sakte hain ya QR scan kar sakte hain. Payment ke baad screenshot upload karke WhatsApp (6268485404) ya Web Admin button dabayein.',
  },
  {
    id: 'timing',
    q: 'Shop kahan hai & timing kya hai?',
    a: '📍 PK Hair Salon, Turpura, Bastar (Near Ram Mandir).\n👤 Owner: PRAHLAD SEN\n⏰ Timing: Subah 9:00 AM se Raat 9:00 PM tak (Lunch Break: 1:00 PM – 1:30 PM).\n📞 Contact: 7974575860',
    link: { to: '/contact', label: 'Map & Location Dekhein →' },
  },
  {
    id: 'discount',
    q: '10% Discount kaise milega?',
    a: '🎁 Jab aap apna link kisi naye dost ko share karte hain aur wo pehli baar account banakar book karta hai, to usko apni pehli booking par ek baar 10% OFF milta hai!',
  },
  {
    id: 'token',
    q: 'Mera Token & 10-min alert kahan dikhega?',
    a: 'Aapka Token "My Appointments" me save rehta hai. Aapke turn se 10 minute pehle aapka phone apne aap vibrate aur alert karega!',
    link: { to: '/my-appointments', label: 'My Appointments Dekhein →' },
  },
];

export default function PkAiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'init',
      from: 'bot',
      text: 'Namaste! 🙏 Main PK Salon AI hoon. Aapko kya puchna hai? Niche diye options par click karein ya apna sawal likhein:',
    },
  ]);

  const handleTopic = (topic) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: 'user', text: topic.q },
      { id: `b-${Date.now() + 1}`, from: 'bot', text: topic.a, link: topic.link },
    ]);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    setInput('');
    const lower = q.toLowerCase();
    let matched = QUICK_TOPICS[0];
    if (lower.includes('pay') || lower.includes('20') || lower.includes('qr') || lower.includes('phonepe')) {
      matched = QUICK_TOPICS[1];
    } else if (lower.includes('time') || lower.includes('kahan') || lower.includes('loc') || lower.includes('address') || lower.includes('open')) {
      matched = QUICK_TOPICS[2];
    } else if (lower.includes('disc') || lower.includes('offer') || lower.includes('10%') || lower.includes('share')) {
      matched = QUICK_TOPICS[3];
    } else if (lower.includes('token') || lower.includes('alert') || lower.includes('status') || lower.includes('appoint')) {
      matched = QUICK_TOPICS[4];
    }
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, from: 'user', text: q },
      { id: `b-${Date.now() + 1}`, from: 'bot', text: matched.a, link: matched.link },
    ]);
  };

  return (
    <div className="no-print fixed right-3 bottom-20 z-40 md:right-5 md:bottom-5">
      {open ? (
        <div className="pk-img-pop flex w-[320px] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-emerald-500/40 bg-[#EFEAE2] shadow-2xl sm:w-[350px]">
          {/* WhatsApp-Style Header */}
          <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs">
                <Bot size={18} />
              </div>
              <div>
                <p className="text-xs font-extrabold">PK Salon AI Helper</p>
                <p className="text-[10px] text-emerald-200">Online • Hindi Help</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI helper"
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Chat Body */}
          <div className="max-h-72 space-y-2.5 overflow-y-auto p-3 text-xs">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 whitespace-pre-line shadow-xs ${
                    m.from === 'user'
                      ? 'rounded-tr-none bg-[#DCF8C6] text-slate-900'
                      : 'rounded-tl-none bg-white text-slate-800'
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  {m.link && (
                    <Link
                      to={m.link.to}
                      onClick={() => setOpen(false)}
                      className="mt-1.5 inline-block text-[11px] font-bold text-[#075E54] underline"
                    >
                      {m.link.label}
                    </Link>
                  )}
                </div>
              </div>
            ))}

            {/* Quick Clickable Hindi Options */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTopic(t)}
                  className="rounded-full border border-[#075E54]/30 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#075E54] shadow-xs transition hover:bg-[#DCF8C6]"
                >
                  {t.q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 bg-[#F0F2F5] px-3 py-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna sawal likhein..."
              className="flex-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs text-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs transition hover:bg-[#1ebe5d]"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open PK Salon AI Helper"
          className="group flex items-center gap-2 rounded-full border-2 border-white/80 bg-gradient-to-r from-[#075E54] to-[#25D366] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_25px_rgba(37,211,102,0.45)] transition hover:scale-105 active:scale-95"
        >
          <MessageCircle size={18} className="shrink-0" />
          <span className="hidden sm:inline">AI Help</span>
          <Sparkles size={13} className="text-amber-200" />
        </button>
      )}
    </div>
  );
}
