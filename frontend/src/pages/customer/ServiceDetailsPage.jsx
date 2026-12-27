import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Calendar, Check, Maximize2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import ServiceCard from '../../components/customer/ServiceCard';

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const { services, setPreviewImage } = useSalon();
  const service = services.find((s) => s.id === id) || services[0];
  const related = services.filter((s) => s.id !== service.id && s.active).slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:grid-cols-2">
        <div
          onClick={() =>
            setPreviewImage({
              src: service.image,
              title: service.name,
              subtitle: `₹${service.price} • ${service.duration} mins`,
            })
          }
          className="group relative cursor-pointer overflow-hidden rounded-2xl bg-slate-100"
        >
          <img
            src={service.image}
            alt={service.name}
            className="h-full max-h-[380px] w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs">
            <Maximize2 size={15} />
          </span>
        </div>
        <div className="flex flex-col justify-center">
          <span className="w-fit rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">{service.category}</span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{service.name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.description}</p>

          <div className="mt-5 flex items-center gap-6 rounded-2xl bg-[#F8F9FB] p-4">
            <div>
              <span className="block text-[11px] text-slate-400">Service Price</span>
              <span className="text-2xl font-bold text-slate-900">₹{service.price}</span>
            </div>
            <div className="h-9 w-px bg-slate-200" />
            <div>
              <span className="block text-[11px] text-slate-400">Duration</span>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Clock size={16} className="text-[#6366F1]" /> {service.duration} mins
              </span>
            </div>
          </div>

          <ul className="mt-5 space-y-2 text-xs text-slate-600">
            <li className="flex items-center gap-2"><Check size={15} className="text-emerald-600" /> Personalized style consultation</li>
            <li className="flex items-center gap-2"><Check size={15} className="text-emerald-600" /> Sanitized tools &amp; premium products</li>
          </ul>

          <Link
            to={`/book?service=${service.id}`}
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-[#131519] px-6 py-3 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Calendar size={16} /> Book Appointment
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Related Services</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
          {related.map((item) => (
            <ServiceCard key={item.id} service={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
