import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Home, Scissors, Calendar, Image, Tag, Users, Gift, Phone,
  UserRound, ClipboardList, Info, Menu, X, LogOut, ChevronLeft, Clock, Instagram, MapPin, ArrowLeft, Bell, CheckCheck, ShieldCheck, Trash2, Search
} from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import BrandLogo from '../components/common/BrandLogo';
import PwaInstallAndUpdate from '../components/common/PwaInstallAndUpdate';
import Modal from '../components/common/Modal';
import PostLoginOnboardingModal from '../components/customer/PostLoginOnboardingModal';
import PkAiAssistant from '../components/customer/PkAiAssistant';
import { requestAllAppPermissions } from '../utils/appPermissions';

const CUSTOMER_SECTIONS = [
  {
    title: null,
    items: [
      { to: '/home', label: 'Home', icon: Home },
      { to: '/book', label: 'Book Appointment', icon: Calendar },
      { to: '/my-appointments', label: 'My Appointments', icon: ClipboardList },
    ],
  },
  {
    title: 'SALON',
    items: [
      { to: '/services', label: 'Services', icon: Scissors },
      { to: '/pricing', label: 'Pricing', icon: Tag },
      { to: '/gallery', label: 'Gallery', icon: Image },
      { to: '/team', label: 'Staff', icon: Users },
      { to: '/offers', label: 'Offers', icon: Gift },
      { to: '/about', label: 'About Shop', icon: Info },
      { to: '/contact', label: 'Location & Contact', icon: Phone },
    ],
  },
  {
    title: 'ACCOUNT',
    items: [
      { to: '/profile', label: 'My Profile', icon: UserRound },
    ],
  },
];

export default function CustomerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return localStorage.getItem('pk_onboarding_done') !== 'true';
    } catch {
      return false;
    }
  });
  const [showPermBanner, setShowPermBanner] = useState(() => {
    try {
      return localStorage.getItem('pk_permissions_prompted') !== 'true';
    } catch {
      return false;
    }
  });
  const [permBusy, setPermBusy] = useState(false);
  const {
    business, customerUser, setCustomerUser, isSalonOpen: salonOpen,
    customerNotifications, setCustomerNotifications, t, triggerVibration,
    servicesSearch, setServicesSearch
  } = useSalon();
  const navigate = useNavigate();
  const location = useLocation();
  const showBack = location.pathname !== '/home';
  const isServicesPage = location.pathname === '/services';

  const unreadCustCount = customerNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (unreadCustCount <= 0) return undefined;
    triggerVibration([150, 80, 150]);
    const iv = setInterval(() => {
      triggerVibration([110, 60, 110]);
    }, 5000);
    return () => clearInterval(iv);
  }, [unreadCustCount]);

  const markAllCustRead = () => {
    setCustomerNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/home');
    }
  };

  const handleLogout = () => {
    setCustomerUser((prev) => ({ ...prev, isLoggedIn: false }));
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#DCE6F7] via-[#E8EFFB] to-[#F3F7FD] text-[#1E293B]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Blue-Gradient Dark Sidebar with PK Hair Salon Logo */}
      <aside
        className={`fixed inset-y-2 left-2 z-50 flex w-64 flex-col rounded-2xl bg-gradient-to-b from-[#0A193A] via-[#0F2859] to-[#173B7A] text-white shadow-xl transition-transform duration-200 lg:sticky lg:top-3 lg:my-3 lg:ml-3 lg:h-[calc(100vh-1.5rem)] lg:shrink-0 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-[110%]'
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          <Link to="/home">
            <BrandLogo size="sm" subtitle />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-blue-200 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
          <ChevronLeft size={16} className="hidden text-blue-300/60 lg:block" />
        </div>

        <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-2">
          {CUSTOMER_SECTIONS.map((section, idx) => (
            <div key={idx}>
              {section.title && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-wider text-blue-200/60 uppercase">
                  {section.title}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-medium transition-all duration-200 active:scale-[0.98] ${
                          isActive
                            ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-md ring-1 ring-white/20'
                            : 'text-blue-100/80 hover:translate-x-1 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon size={17} className="shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
          {/* Compact Shop Location Card */}
          <Link
            to="/contact"
            onClick={() => setSidebarOpen(false)}
            className="flex items-start gap-2.5 rounded-xl border border-[#D4AF37]/30 bg-white/10 p-2.5 transition-all duration-200 hover:bg-white/15"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/20 text-[#F7E29C]">
              <MapPin size={14} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-bold text-[#F7E29C]">PK Salon — Shop Location</p>
              <p className="truncate text-[10px] text-blue-100/85">
                {business.shortAddress} • {business.landmark}
              </p>
            </div>
          </Link>

          <Link to="/profile" className="flex items-center gap-3 rounded-xl bg-white/10 p-2.5 transition hover:bg-white/15">
            <img
              src={customerUser.avatar}
              alt={customerUser.name}
              className="h-9 w-9 shrink-0 rounded-full border border-white/40 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {customerUser.isLoggedIn ? customerUser.name : 'Guest Client'}
              </p>
              <p className="truncate text-[11px] text-blue-200">View Profile</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-500/20 py-2 text-xs font-medium text-red-200 transition hover:bg-red-500/30 active:scale-95"
          >
            <LogOut size={13} /> {customerUser.isLoggedIn ? 'Logout' : 'Login'}
          </button>
          <PwaInstallAndUpdate />
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col p-3 pb-20 sm:p-5 md:pb-5">
        {/* White Premium Navbar with Animated Blue-Red Gradient Border */}
        <header className="pk-navbar-glow sticky top-2 z-30 mb-3 flex h-14 items-center justify-between gap-2 rounded-2xl bg-white/95 px-3 text-[#0F2859] backdrop-blur-md sm:h-16 sm:px-5">
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex items-center justify-center rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 text-[#1D4ED8] transition hover:bg-blue-50 active:scale-95 lg:hidden"
            >
              <Menu size={18} />
            </button>
            {showBack && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go Back"
                className="no-print inline-flex items-center gap-1 rounded-xl border border-blue-100 bg-[#F8FAFF] px-2.5 py-1.5 text-xs font-bold text-[#0F2859] transition hover:border-blue-300 hover:text-[#1D4ED8] active:scale-95"
              >
                <ArrowLeft size={14} /> <span className="hidden sm:inline">Back</span>
              </button>
            )}
            <span className={`text-xs font-extrabold tracking-widest text-[#0F2859] uppercase ${isServicesPage ? 'hidden xl:inline' : 'hidden lg:inline'}`}>
              PK HAIR SALON
            </span>
          </div>

          {/* Services Search Inside Navbar (Only visible on /services) */}
          {isServicesPage && (
            <div className="relative mx-1 flex-1 max-w-xs sm:max-w-sm">
              <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#2563EB]" />
              <input
                type="text"
                value={servicesSearch}
                onChange={(e) => setServicesSearch(e.target.value)}
                placeholder="Search services..."
                aria-label="Search services"
                className="w-full rounded-xl border border-blue-200 bg-[#F8FAFF] py-1.5 pr-7 pl-8 text-xs font-medium text-slate-900 transition focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              {servicesSearch && (
                <button
                  type="button"
                  onClick={() => setServicesSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}

          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap sm:gap-2">
            {/* Open / Closed Status Pill */}
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-semibold sm:px-3 sm:py-1.5 sm:text-xs ${
                salonOpen
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-red-200 bg-red-50 text-red-600'
              }`}
            >
              <Clock size={12} className="shrink-0" />
              <span>{salonOpen ? t('Open', 'Khula Hai') : t('Closed', 'Band Hai')}</span>
            </span>

            {/* Customer Notification Bell (Rings, Vibrates & Glows when unread) */}
            <button
              type="button"
              onClick={() => {
                triggerVibration([160, 70, 160]);
                setNotifOpen(true);
              }}
              aria-label="Customer Notifications"
              className={`relative inline-flex items-center justify-center rounded-full p-2 transition ${
                unreadCustCount > 0
                  ? 'bg-gradient-to-br from-red-500 to-amber-500 text-white shadow-[0_0_16px_rgba(239,68,68,0.65)]'
                  : 'border border-blue-100 bg-[#F8FAFF] text-[#0F2859] hover:bg-blue-50'
              }`}
            >
              {unreadCustCount > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/50 animate-ping"
                />
              )}
              <Bell size={16} className={unreadCustCount > 0 ? 'pk-bell-ring relative z-10' : 'relative z-10'} />
              {unreadCustCount > 0 && (
                <span className="absolute -top-1 -right-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-[#050505] text-[10px] font-bold text-[#F7E29C] ring-2 ring-white">
                  {unreadCustCount}
                </span>
              )}
            </button>

            {/* User Avatar + Name in Navbar */}
            <Link
              to="/profile"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-blue-100 bg-[#F8FAFF] py-1 pr-2.5 pl-1 text-[#0F2859] transition hover:border-blue-300 hover:bg-blue-50 sm:pr-3"
            >
              <img
                src={customerUser.avatar}
                alt={customerUser.name}
                className="h-7 w-7 shrink-0 rounded-full object-cover"
              />
              <span className="hidden max-w-[90px] truncate whitespace-nowrap text-xs font-bold text-[#0F2859] sm:inline sm:max-w-none">
                {customerUser.isLoggedIn ? customerUser.name : 'Guest'}
              </span>
            </Link>
          </div>
        </header>

        {showPermBanner && !(customerUser.isLoggedIn && showOnboarding) && (
          <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-[#0F2859] via-[#13357B] to-[#1D4ED8] px-4 py-3 text-white shadow-sm">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={18} className="shrink-0 text-[#F7E29C]" />
              <p className="text-xs font-medium text-blue-50">
                Allow app permissions (Notifications, Location, Camera &amp; Storage) for turn alerts, gallery token save &amp; directions.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={permBusy}
                onClick={async () => {
                  setPermBusy(true);
                  await requestAllAppPermissions();
                  setPermBusy(false);
                  setShowPermBanner(false);
                }}
                className="rounded-xl bg-[#D4AF37] px-3.5 py-1.5 text-[11px] font-extrabold text-[#050505] shadow-xs transition hover:bg-[#F2C76B] active:scale-95 disabled:opacity-60"
              >
                {permBusy ? 'Allowing...' : 'Allow All'}
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.setItem('pk_permissions_prompted', 'true');
                  } catch {
                    // ignore
                  }
                  setShowPermBanner(false);
                }}
                className="rounded-xl border border-white/25 px-3 py-1.5 text-[11px] font-semibold text-white/90 hover:bg-white/10"
              >
                Later
              </button>
            </div>
          </div>
        )}

        {customerUser.isLoggedIn && !showOnboarding && (
          <PwaInstallAndUpdate variant="banner" />
        )}

        <main key={location.pathname} className="pk-page-enter flex-1">
          <Outlet />
        </main>

        {/* Customer Notifications Modal */}
        <Modal
          isOpen={notifOpen}
          onClose={() => setNotifOpen(false)}
          title={t('Notifications', 'Aapke Notifications')}
        >
          <div className="space-y-3">
            {customerNotifications.length > 0 && (
              <div className="flex items-center justify-end gap-2">
                {unreadCustCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllCustRead}
                    className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100"
                  >
                    <CheckCheck size={14} /> {t('Mark Read', 'Read Karein')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCustomerNotifications([])}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                >
                  <Trash2 size={14} /> {t('Clear All', 'Sab Delete Karein')}
                </button>
              </div>
            )}
            {customerNotifications.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                {t('No notifications yet. Booking & reminder updates will appear here.', 'Abhi koi notification nahi hai. Booking aur turn alerts yahan dikhenge.')}
              </p>
            ) : (
              customerNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() =>
                    setCustomerNotifications((prev) => prev.filter((item) => item.id !== n.id))
                  }
                  className={`cursor-pointer rounded-xl border p-3 text-xs transition hover:border-blue-300 ${
                    n.read ? 'border-slate-200 bg-slate-50' : 'border-blue-200 bg-blue-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{n.title}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500">{n.time}</span>
                      <button
                        type="button"
                        aria-label="Delete notification"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCustomerNotifications((prev) => prev.filter((item) => item.id !== n.id));
                        }}
                        className="rounded-lg border border-red-200 bg-white p-1 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-slate-600">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </Modal>

        {/* Simple Minimal Footer */}
        <footer className="no-print mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-100 bg-white px-5 py-3 text-xs text-slate-500 shadow-sm">
          <div className="flex items-center gap-2">
            <BrandLogo size="xs" showText={false} />
            <span className="font-semibold text-slate-700">© {new Date().getFullYear()} {business.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://www.instagram.com/__.prahlad.__07/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-pink-600 hover:underline"
            >
              <Instagram size={14} /> Prahlad Sen
            </a>
            <Link to="/about" className="font-semibold text-[#2563EB] hover:underline">
              About Shop
            </Link>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation (HOME, SERVICE, BOOK, TOKEN, PROFILE) */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t border-blue-100 bg-white/95 px-1.5 py-1.5 shadow-lg backdrop-blur-md md:hidden">
        {[
          { to: '/home', label: 'HOME', icon: Home },
          { to: '/services', label: 'SERVICE', icon: Scissors },
          { to: '/book', label: 'BOOK', icon: Calendar },
          { to: '/my-appointments', label: 'TOKEN', icon: ClipboardList },
          { to: '/profile', label: 'PROFILE', icon: UserRound },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] shadow-2xs'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`
              }
            >
              <Icon size={17} className="shrink-0" />
              <span className="whitespace-nowrap">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {customerUser.isLoggedIn && showOnboarding && (
        <PostLoginOnboardingModal
          onComplete={() => {
            setShowOnboarding(false);
            setShowPermBanner(false);
          }}
        />
      )}

      {customerUser.isLoggedIn && !showOnboarding && <PkAiAssistant />}
    </div>
  );
}
