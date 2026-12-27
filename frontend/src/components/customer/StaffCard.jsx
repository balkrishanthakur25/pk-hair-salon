import React from 'react';
import { Calendar, Clock, Instagram, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../../context/SalonContext';

export default function StaffCard({ member }) {
  const { setPreviewImage } = useSalon();

  return (
    <div className="group overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-b from-white to-[#F8FAFF] shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-xl">
      <div
        onClick={() =>
          setPreviewImage({
            src: member.image,
            title: member.name,
            subtitle: `${member.position} • ${member.specialization}`,
          })
        }
        className="relative h-36 w-full cursor-pointer overflow-hidden bg-slate-100 sm:h-60"
      >
        <img
          src={member.image}
          alt={member.name}
          style={{
            transform: `translate(${member.photoX || 0}%, ${member.photoY || 0}%) scale(${member.photoZoom || 1})`,
          }}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-80 backdrop-blur-xs transition group-hover:opacity-100">
          <Maximize2 size={13} />
        </span>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A193A]/95 via-[#0A193A]/50 to-transparent p-2.5 sm:p-4">
          <span className="block truncate text-[9px] font-semibold tracking-wider text-blue-200 uppercase sm:text-[11px]">
            {member.position}
          </span>
          <h3 className="truncate text-xs font-bold text-white sm:text-lg">{member.name}</h3>
        </div>
      </div>
      <div className="p-3 sm:p-4">
        <p className="hidden text-xs text-slate-600 sm:block">
          <strong className="text-slate-900">Specialization:</strong> {member.specialization}
        </p>
        <div className="flex items-center justify-between text-[10px] text-slate-500 sm:mt-2.5 sm:text-xs">
          <span className="truncate">{member.experience}</span>
          <span className="hidden items-center gap-1 font-medium text-[#1D4ED8] sm:inline-flex">
            <Clock size={13} /> {member.workingHours}
          </span>
        </div>

        <div className="mt-2.5 flex flex-col gap-1.5 sm:mt-4 sm:flex-row sm:gap-2">
          <Link
            to={`/book?staff=${member.id}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-3 py-2 text-[11px] font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95 sm:py-2.5 sm:text-xs"
          >
            <Calendar size={13} /> Book
          </Link>
          {member.instagram && (
            <a
              href={member.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-pink-200 bg-gradient-to-r from-pink-50 to-purple-50 px-3 py-2 text-[11px] font-semibold text-pink-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:scale-95 sm:py-2.5 sm:text-xs"
            >
              <Instagram size={13} /> Follow Me
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
