import React, { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';

export default function AdminReviewsPage() {
  const { reviews, setReviews } = useSalon();
  const [replyDrafts, setReplyDrafts] = useState({});

  const handleReply = (id) => {
    const text = replyDrafts[id]?.trim();
    if (!text) return;
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, reply: text } : r)));
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-[#0f2d6b] sm:text-2xl">Reviews &amp; Ratings</h1>
        <p className="mt-0.5 text-xs text-slate-500">Respond to client feedback and monitor salon satisfaction.</p>
      </div>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <div key={rev.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-slate-900">{rev.customer}</p>
                <p className="text-xs font-medium text-[#6366F1]">{rev.service} • {rev.date}</p>
              </div>
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} size={15} fill="currentColor" />
                ))}
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">&ldquo;{rev.comment}&rdquo;</p>
            {rev.reply ? (
              <div className="mt-4 rounded-xl border border-indigo-200 bg-[#EEF2FF] p-3 text-xs text-[#4F46E5]">
                <strong>Admin Reply:</strong> {rev.reply}
              </div>
            ) : (
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Write a reply..."
                  value={replyDrafts[rev.id] || ''}
                  onChange={(e) => setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })}
                  className="flex-1 rounded-xl border border-slate-200 bg-[#F8F9FB] px-3.5 py-2 text-xs text-slate-900 focus:border-[#6366F1] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleReply(rev.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#131519] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Send size={13} /> Reply
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
