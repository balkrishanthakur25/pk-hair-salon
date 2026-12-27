import React from 'react';
import { Clock, ArrowRight, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../../context/SalonContext';

export default function ServiceCard({ service }) {
  const { setPreviewImage } = useSalon();

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-b from-white to-[#F8FAFF] shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-xl">
      <div
        onClick={() =>
          setPreviewImage({
            src: service.image,
            title: service.name,
            subtitle: `₹${service.price} • ${service.duration} mins`,
          })
        }
        className="relative h-28 w-full cursor-pointer overflow-hidden bg-slate-100 sm:h-44"
      >
        <img
          src={service.image}
          alt={service.name}
          className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-80 backdrop-blur-xs transition group-hover:opacity-100">
          <Maximize2 size={13} />
        </span>
        <span className="absolute top-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#1D4ED8] shadow-xs sm:top-3 sm:left-3 sm:px-3 sm:py-1 sm:text-[11px]">
          {service.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-start justify-between gap-1.5">
          <h3 className="line-clamp-2 text-xs font-bold text-slate-900 sm:text-sm">{service.name}</h3>
          <span className="shrink-0 text-xs font-extrabold text-[#1D4ED8] sm:text-base">₹{service.price}</span>
        </div>
        <p className="mt-1.5 hidden line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500 sm:block">
          {service.description}
        </p>
        <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-500 sm:mt-3">
          <Clock size={12} className="text-[#2563EB]" />
          <span>{service.duration} mins</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-1.5 sm:mt-4 sm:grid-cols-2 sm:gap-2">
          <Link
            to={`/services/${service.id}`}
            className="hidden items-center justify-center rounded-xl border border-blue-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#1D4ED8] transition hover:bg-blue-50 sm:inline-flex"
          >
            Details
          </Link>
          <Link
            to={`/book?service=${service.id}`}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-2.5 py-2 text-[11px] font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95 sm:text-xs"
          >
            Book <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}
