import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Scissors } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useSalon } from '../../context/SalonContext';

export default function Footer() {
  const { business } = useSalon();

  return (
    <footer className="border-t border-[#333333] bg-[#080808] pb-20 md:pb-0">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <BrandLogo />
          <p className="mt-4 text-sm leading-relaxed text-[#A5A5A5]">
            {business.tagline} Precision haircuts, beard sculpting, and luxury grooming in Bastar.
          </p>
        </div>

        <div>
          <h4 className="font-serif-luxury text-base font-semibold text-white">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#A5A5A5]">
            <li><Link to="/about" className="transition hover:text-[#D6A63C]">About Us</Link></li>
            <li><Link to="/services" className="transition hover:text-[#D6A63C]">Services</Link></li>
            <li><Link to="/pricing" className="transition hover:text-[#D6A63C]">Pricing</Link></li>
            <li><Link to="/gallery" className="transition hover:text-[#D6A63C]">Gallery</Link></li>
            <li><Link to="/team" className="transition hover:text-[#D6A63C]">Our Team</Link></li>
            <li><Link to="/offers" className="transition hover:text-[#D6A63C]">Offers &amp; Packages</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif-luxury text-base font-semibold text-white">Client Portal</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#A5A5A5]">
            <li><Link to="/book" className="transition hover:text-[#D6A63C]">Book Appointment</Link></li>
            <li><Link to="/my-appointments" className="transition hover:text-[#D6A63C]">My Appointments</Link></li>
            <li><Link to="/login" className="transition hover:text-[#D6A63C]">Customer Login</Link></li>
            <li><Link to="/signup" className="transition hover:text-[#D6A63C]">Create Account</Link></li>
            <li><Link to="/admin/login" className="inline-flex items-center gap-1.5 text-[#D6A63C] transition hover:text-[#F2C76B]"><Scissors size={14} /> Admin Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif-luxury text-base font-semibold text-white">Visit PK Salon</h4>
          <ul className="mt-4 space-y-3 text-sm text-[#A5A5A5]">
            <li className="flex items-start gap-2.5">
              <MapPin size={18} className="mt-0.5 shrink-0 text-[#D6A63C]" />
              <span>{business.address}<br />({business.landmark})</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone size={18} className="shrink-0 text-[#D6A63C]" />
              <a href={`tel:${business.phone}`} className="transition hover:text-white">{business.phone}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock size={18} className="shrink-0 text-[#D6A63C]" />
              <span>{business.openingHours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#333333]/80 bg-[#080808]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-[#A5A5A5] sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {business.name}. All rights reserved.</p>
          <p>{business.shortAddress} • {business.openingHoursShort}</p>
        </div>
      </div>
    </footer>
  );
}
