import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Calendar, UserRound, Phone } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useSalon } from '../../context/SalonContext';

const NAV_LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/team', label: 'Our Team' },
  { to: '/offers', label: 'Offers' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { business, customerUser } = useSalon();

  return (
    <header className="sticky top-0 z-40 border-b border-[#333333]/80 bg-[#080808]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/home" onClick={() => setOpen(false)}>
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${
                  isActive ? 'text-[#D6A63C]' : 'text-[#A5A5A5] hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={`tel:${business.phone}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A5A5A5] transition hover:text-[#F2C76B]"
          >
            <Phone size={15} className="text-[#D6A63C]" />
            {business.phone}
          </a>
          <Link
            to={customerUser.isLoggedIn ? '/profile' : '/login'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#333333] bg-[#151515] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#D6A63C]"
          >
            <UserRound size={15} className="text-[#D6A63C]" />
            {customerUser.isLoggedIn ? 'Account' : 'Login'}
          </Link>
          <Link
            to="/book"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D6A63C] px-4 py-2.5 text-xs font-semibold text-[#080808] transition hover:bg-[#F2C76B]"
          >
            <Calendar size={15} />
            Book Appointment
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          className="inline-flex items-center justify-center rounded-xl border border-[#333333] bg-[#151515] p-2.5 text-white lg:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#333333] bg-[#080808] px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#1C1C1C] text-[#D6A63C]'
                      : 'text-[#A5A5A5] hover:bg-[#151515] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#333333] pt-4">
            <Link
              to={customerUser.isLoggedIn ? '/profile' : '/login'}
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#333333] bg-[#151515] py-3 text-sm font-semibold text-white"
            >
              <UserRound size={16} className="text-[#D6A63C]" />
              {customerUser.isLoggedIn ? 'Profile' : 'Login'}
            </Link>
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D6A63C] py-3 text-sm font-semibold text-[#080808]"
            >
              <Calendar size={16} />
              Book Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
