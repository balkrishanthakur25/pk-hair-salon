import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, CalendarDays, Users, Scissors, FolderKanban,
  UserCheck, Image, Gift, Wallet, Star, BarChart3, Bell, Settings, UserRound,
  Menu, X, LogOut, ExternalLink, ChevronLeft, Power, ArrowLeft, Home
} from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import BrandLogo from '../components/common/BrandLogo';

const ADMIN_SECTIONS = [
  {
    title: null,
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/bookings', label: 'Dashboard Booking', icon: Calendar },
      { to: '/admin/reports', label: 'Summary', icon: BarChart3 },
    ],
  },
  {
    title: 'SALON MANAGEMENT',
    items: [
      { to: '/admin/calendar', label: 'Calendar', icon: CalendarDays },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/services', label: 'Services', icon: Scissors },
      { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
      { to: '/admin/staff', label: 'Staff', icon: UserCheck },
      { to: '/admin/gallery', label: 'Gallery', icon: Image },
      { to: '/admin/offers', label: 'Offers', icon: Gift },
      { to: '/admin/payments', label: 'Payments', icon: Wallet },
      { to: '/admin/reviews', label: 'Reviews', icon: Star },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
      { to: '/admin/profile', label: 'Profile', icon: UserRound },
    ],
  },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { notifications, adminUser, setAdminUser, isSalonOpen, setShopMode, triggerVibration } = useSalon();
  const navigate = useNavigate();
  const location = useLocation();
  const showBack = location.pathname !== '/admin';

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/admin');
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (unreadCount <= 0) return undefined;
    triggerVibration([160, 80, 160]);
    const iv = setInterval(() => {
      triggerVibration([120, 70, 120]);
    }, 5000);
    return () => clearInterval(iv);
  }, [unreadCount]);

  if (!adminUser.isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    setAdminUser((prev) => ({ ...prev, isLoggedIn: false }));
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

      {/* Left Dark Blue-Gradient Sidebar with PK Hair Salon Logo */}
      <aside
        className={`fixed inset-y-2 left-2 z-50 flex w-64 flex-col rounded-2xl bg-gradient-to-b from-[#0A193A] via-[#0F2859] to-[#173B7A] text-white shadow-xl transition-transform duration-200 lg:sticky lg:top-3 lg:my-3 lg:ml-3 lg:h-[calc(100vh-1.5rem)] lg:shrink-0 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-[110%]'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link to="/admin">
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

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
          {ADMIN_SECTIONS.map((section, idx) => (
            <div key={idx}>
              {section.title && (
                <p className="mb-2 px-3 text-[10px] font-semibold tracking-wider text-blue-200/60 uppercase">
                  {section.title}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all duration-200 active:scale-[0.98] ${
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

        <div className="border-t border-white/10 p-3.5 space-y-2.5">
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 p-2.5 backdrop-blur-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D4AF37] to-[#F2C76B] text-xs font-extrabold text-[#050505] shadow-xs">
              PK
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{adminUser.name}</p>
              <p className="truncate text-[11px] text-blue-200">{adminUser.role}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/home"
              className="flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2 text-[11px] font-semibold text-blue-100 transition-all duration-200 hover:bg-white/20 hover:text-white active:scale-95"
            >
              <ExternalLink size={12} /> User Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1 rounded-xl bg-red-500/20 py-2 text-[11px] font-semibold text-red-200 transition-all duration-200 hover:bg-red-500/30 active:scale-95"
            >
              <LogOut size={12} /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col p-3 pb-20 sm:p-5 sm:pb-20">
        {/* Top White Navbar with Subtle Animated Blue-Red Border */}
        <header className="pk-navbar-glow sticky top-2 z-30 mb-3 flex h-14 items-center justify-between gap-2 rounded-2xl bg-white/95 px-3 text-[#0F2859] backdrop-blur-md sm:h-16 sm:px-5">
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="inline-flex items-center justify-center rounded-xl border border-blue-100 bg-[#F8FAFF] p-2 text-[#1D4ED8] hover:bg-blue-50 lg:hidden"
            >
              <Menu size={18} />
            </button>
            {showBack && (
              <button
                type="button"
                onClick={handleBack}
                className="no-print inline-flex items-center gap-1 rounded-xl border border-blue-100 bg-[#F8FAFF] px-2.5 py-1.5 text-xs font-bold text-[#0F2859] transition hover:border-blue-300 hover:text-[#1D4ED8] active:scale-95"
              >
                <ArrowLeft size={14} /> <span className="hidden sm:inline">Back</span>
              </button>
            )}
            <span className="hidden text-xs font-extrabold tracking-widest text-[#0F2859] uppercase lg:inline">
              PK HAIR SALON • ADMIN
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3">
            {/* 1-Click Admin Shop ON/OFF Toggle */}
            <button
              type="button"
              onClick={() => setShopMode(isSalonOpen ? 'closed' : 'open')}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95 ${
                isSalonOpen
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
              }`}
              title="Click to turn Shop Open or Closed"
            >
              <Power size={14} />
              <span>Shop: {isSalonOpen ? 'OPEN' : 'CLOSED'}</span>
            </button>

            <Link
              to="/admin/notifications"
              className={`relative inline-flex items-center justify-center rounded-full p-2 transition ${
                unreadCount > 0
                  ? 'bg-gradient-to-br from-red-500 to-amber-500 text-white shadow-[0_0_16px_rgba(239,68,68,0.65)]'
                  : 'border border-blue-100 bg-[#F8FAFF] text-[#0F2859] hover:bg-blue-50'
              }`}
              title={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
            >
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/50 animate-ping"
                />
              )}
              <Bell size={17} className={unreadCount > 0 ? 'pk-bell-ring relative z-10' : 'relative z-10'} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-[#050505] text-[10px] font-bold text-[#F7E29C] ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link to="/admin/profile" className="inline-flex items-center gap-2 text-right">
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-[#0F2859]">{adminUser.name}</p>
                <p className="text-[11px] text-slate-500">{adminUser.role}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-gradient-to-br from-[#0F2859] to-[#2563EB] text-xs font-extrabold text-white">
                PK
              </div>
            </Link>
          </div>
        </header>

        {/* Admin Welcome Greeting */}
        <div className="no-print mb-4 px-1 pt-1">
          <h2 className="text-lg font-extrabold tracking-tight text-[#0f2d6b] sm:text-2xl">
            Hi <span className="text-[#2563EB]">Prahlad Sen</span>,{' '}
            <span className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#B45309] bg-clip-text text-transparent">
              aapka aapke shop par swagat hai!
            </span>
          </h2>
          <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">
            PK Hair Salon • Admin Control Panel
          </p>
        </div>

        <main key={location.pathname} className="pk-page-enter flex-1">
          <Outlet />
        </main>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-5 py-3.5 text-xs text-slate-500 shadow-sm border border-slate-200/70">
          <span>Copyright © {new Date().getFullYear()} PK Salon</span>
          <span className="font-semibold text-slate-700">PK Salon Admin</span>
        </footer>
      </div>

      {/* Admin Fixed Bottom Navigation (Home, Booking, Advance Payment) */}
      <nav
        aria-label="Admin bottom navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-1 border-t border-blue-100 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur-md sm:gap-2 sm:px-3 lg:left-[276px]"
      >
        {[
          { to: '/admin', label: 'Home', icon: Home, end: true },
          { to: '/admin/bookings', label: 'Booking', icon: Calendar },
          { to: '/admin/payments', label: 'Advance Payment', icon: Wallet },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10.5px] font-bold whitespace-nowrap transition-all duration-200 sm:gap-2 sm:px-2 sm:text-xs ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon size={15} className="shrink-0 sm:h-4 sm:w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
