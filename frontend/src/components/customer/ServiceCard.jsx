import React from 'react';
import { Clock, ArrowRight, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSalon } from '../../context/SalonContext';

export default function ServiceCard({ service }) {
  const { setPreviewImage } = useSalon();
  const durationLabel =
    Number(service.duration) === 60
      ? '1 hr'
      : `${service.duration} mins`;

  return (
    <div className="pk-card-hover group flex flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm sm:flex-row">
      {/* Left Service Image */}
      <div
        onClick={() =>
          setPreviewImage({
            src: service.image,
            title: service.name,
            subtitle: `₹${service.price} • ${durationLabel}`,
          })
        }
        className="relative h-44 w-full shrink-0 cursor-pointer overflow-hidden bg-slate-100 sm:h-auto sm:w-40 md:w-44"
      >
        <img
          src={service.image}
          alt={service.name}
          className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white opacity-80 backdrop-blur-xs transition group-hover:opacity-100">
          <Maximize2 size={13} />
        </span>
        <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8] shadow-xs">
          {service.category}
        </span>
      </div>

      {/* Right Service Information */}
      <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0f2d6b] sm:text-base">{service.name}</h3>
            <span className="shrink-0 rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-sm font-extrabold text-[#1D4ED8]">
              ₹{service.price}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {service.description}
          </p>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Clock size={13} className="text-[#2563EB]" />
            <span>{durationLabel}</span>
          </span>

          <div className="flex items-center gap-2">
            <Link
              to={`/services/${service.id}`}
              className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] transition hover:bg-blue-50"
            >
              Details
            </Link>
            <Link
              to={`/book?service=${service.id}`}
              className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#0F2859] to-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
            >
              Book Now <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
