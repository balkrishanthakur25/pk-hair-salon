import React, { createContext, useContext, useEffect, useState } from 'react';
import { BUSINESS_INFO, isSalonOpenNow } from '../data/business';
import defaultPaymentQr from '../assets/pk-payment-qr.jpg';
import { SERVICE_CATEGORIES, INITIAL_SERVICES, INITIAL_OFFERS } from '../data/services';
import { INITIAL_STAFF } from '../data/staff';
import { INITIAL_GALLERY } from '../data/gallery';
import {
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_REVIEWS,
  INITIAL_NOTIFICATIONS,
  TIME_SLOTS_45_MIN,
} from '../data/bookings';

const SalonContext = createContext(null);

/**
 * Generate a stylish illustrated male character SVG avatar (with hair, beard, glasses & hoodie variations)
 * seeded from the user's name and variant index.
 */
export function normalizeIndianPhone(raw = '') {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
}

export function isValidIndianPhone(raw = '') {
  const clean = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(clean) && !/^(\d)\1{9}$/.test(clean);
}

export function generateAvatarFromName(fullName = 'PK', variant = 0) {
  const seedStr = String(fullName || 'PK').trim().toUpperCase();
  let h1 = 2166136261;
  let h2 = 1315423911;
  for (let i = 0; i < seedStr.length; i++) {
    const ch = seedStr.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619) >>> 0;
    h2 = ((h2 << 5) + h2 + ch * (i + 7)) >>> 0;
  }
  const v = Math.abs(variant);

  const skinTones = ['#F7C9A6', '#EAB18B', '#F0BA95', '#D99B72', '#C6865C', '#F4C6A4', '#DF9F78'];
  const hairColors = ['#1C1917', '#2C2220', '#3B2B23', '#1A1A2E', '#4A3228', '#5C3A21', '#0F172A'];
  const jacketColors = ['#07152E', '#1E3A8A', '#0F766E', '#7C2D12', '#312E81', '#1E293B', '#581C87', '#065F46'];
  const shirtColors = ['#3B82F6', '#D4AF37', '#38BDF8', '#F59E0B', '#60A5FA', '#A78BFA', '#34D399', '#F472B6'];
  const bgColors = ['#DBEAFE', '#FEF3C7', '#E0E7FF', '#D1FAE5', '#FCE7F3', '#E0F2FE', '#EDE9FE', '#F1F5F9'];

  const skin = skinTones[(h1 + v) % skinTones.length];
  const hair = hairColors[((h1 >>> 3) + v) % hairColors.length];
  const jacket = jacketColors[((h2 >>> 2) + v) % jacketColors.length];
  const shirt = shirtColors[((h2 >>> 5) + v) % shirtColors.length];
  const bg = bgColors[((h1 >>> 7) + v) % bgColors.length];

  const hairStyle = ((h1 >>> 5) + h2 + v) % 7;
  const beardStyle = ((h2 >>> 4) + h1 + v) % 5;
  const eyewearStyle = ((h1 >>> 9) + (h2 >>> 3) + v) % 5;

  const hairPaths = [
    // Pompadour wave
    `<path d="M40 48 C38 28 54 16 72 19 C86 21 90 32 87 48 C83 38 75 34 64 35 C52 36 45 40 40 48 Z" fill="${hair}"/>`,
    // Spiky fade
    `<path d="M41 48 L39 34 L48 36 L52 22 L60 30 L68 18 L74 30 L84 26 L88 48 C82 38 74 36 64 36 C54 36 46 39 41 48 Z" fill="${hair}"/>`,
    // Side part
    `<path d="M40 48 C39 27 53 19 68 20 C84 21 89 33 87 48 C82 39 76 36 66 36 C56 36 49 34 45 38 C43 41 41 44 40 48 Z" fill="${hair}"/><path d="M52 26 Q64 30 78 24" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.5" fill="none"/>`,
    // Curly top
    `<path d="M40 48 C36 36 42 26 50 26 C52 19 62 17 68 22 C76 17 86 22 86 30 C91 34 90 43 86 48 C80 39 72 36 64 36 C54 36 46 40 40 48 Z" fill="${hair}"/>`,
    // Clean buzz
    `<path d="M42 47 C42 29 53 24 64 24 C75 24 86 29 86 47 C82 39 74 36 64 36 C54 36 46 39 42 47 Z" fill="${hair}"/>`,
    // Slick back
    `<path d="M40 48 C40 27 52 20 64 20 C76 20 88 27 88 48 C84 37 74 32 64 32 C54 32 44 37 40 48 Z" fill="${hair}"/><path d="M52 24 L56 32 M64 22 L64 31 M76 24 L72 32" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.4" stroke-linecap="round"/>`,
    // Undercut
    `<path d="M42 46 C40 24 58 17 74 21 C85 24 89 34 86 46 C81 36 73 34 62 34 C51 34 45 38 42 46 Z" fill="${hair}"/>`,
  ];

  const beardPaths = [
    // Full groomed beard
    `<path d="M43 56 C43 76 52 84 64 84 C76 84 85 76 85 56 L82 58 C80 71 73 75 64 75 C55 75 48 71 46 58 Z" fill="${hair}"/><path d="M53 67 Q64 63 75 67" fill="none" stroke="${hair}" stroke-width="3.2" stroke-linecap="round"/>`,
    // Royal mustache + goatee
    `<path d="M54 67 Q64 63 74 67" fill="none" stroke="${hair}" stroke-width="3" stroke-linecap="round"/><path d="M58 74 Q64 83 70 74 Z" fill="${hair}"/>`,
    // Sharp mustache only
    `<path d="M52 67 Q58 63 64 66 Q70 63 76 67" fill="none" stroke="${hair}" stroke-width="3" stroke-linecap="round"/>`,
    // Light stubble
    `<path d="M44 59 C44 76 53 83 64 83 C75 83 84 76 84 59 L82 60 C80 72 73 77 64 77 C55 77 48 72 46 60 Z" fill="${hair}" fill-opacity="0.32"/>`,
    // Clean shave
    ``,
  ];

  const eyewearPaths = [
    // Dark square glasses
    `<rect x="44" y="48" width="17" height="12" rx="4" fill="none" stroke="#1E293B" stroke-width="2.2"/><rect x="67" y="48" width="17" height="12" rx="4" fill="none" stroke="#1E293B" stroke-width="2.2"/><line x1="61" y1="53" x2="67" y2="53" stroke="#1E293B" stroke-width="2.2"/>`,
    // Royal sunglasses
    `<rect x="44" y="48" width="18" height="12" rx="4" fill="#0F172A" stroke="#D4AF37" stroke-width="1.6"/><rect x="66" y="48" width="18" height="12" rx="4" fill="#0F172A" stroke="#D4AF37" stroke-width="1.6"/><line x1="62" y1="53" x2="66" y2="53" stroke="#D4AF37" stroke-width="1.8"/>`,
    // Round gold-rim glasses
    `<circle cx="53" cy="54" r="7.5" fill="none" stroke="#B45309" stroke-width="2"/><circle cx="75" cy="54" r="7.5" fill="none" stroke="#B45309" stroke-width="2"/><line x1="60.5" y1="54" x2="67.5" y2="54" stroke="#B45309" stroke-width="2"/>`,
    // Aviator shades
    `<path d="M44 49 H61 L59 60 C55 62 47 61 45 57 Z" fill="#1E293B" fill-opacity="0.85" stroke="#D4AF37" stroke-width="1.4"/><path d="M67 49 H84 L83 57 C81 61 73 62 69 60 Z" fill="#1E293B" fill-opacity="0.85" stroke="#D4AF37" stroke-width="1.4"/><line x1="61" y1="51" x2="67" y2="51" stroke="#D4AF37" stroke-width="1.6"/>`,
    // None
    ``,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
    <defs><clipPath id="c"><circle cx="64" cy="64" r="62"/></clipPath></defs>
    <circle cx="64" cy="64" r="62" fill="#FFFFFF"/>
    <g clip-path="url(#c)">
      <ellipse cx="64" cy="94" rx="52" ry="40" fill="${bg}"/>
      <path d="M16 128 C20 98 38 90 64 90 C90 90 108 98 112 128 Z" fill="${jacket}"/>
      <path d="M42 92 L64 128 L86 92 C78 96 50 96 42 92 Z" fill="${shirt}"/>
      <path d="M54 76 L54 96 Q64 102 74 96 L74 76 Z" fill="${skin}"/>
      <ellipse cx="42" cy="57" rx="4.5" ry="7" fill="${skin}"/>
      <ellipse cx="86" cy="57" rx="4.5" ry="7" fill="${skin}"/>
      <path d="M43 48 C43 32 85 32 85 48 L85 62 C85 77 75 84 64 84 C53 84 43 77 43 62 Z" fill="${skin}"/>
      ${hairPaths[hairStyle]}
      <path d="M48 47 Q53 44 58 46" fill="none" stroke="${hair}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M70 46 Q75 44 80 47" fill="none" stroke="${hair}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="53" cy="54" r="2.2" fill="#1E293B"/>
      <circle cx="75" cy="54" r="2.2" fill="#1E293B"/>
      <path d="M64 53 L62 61 L66 62" fill="none" stroke="#C98A63" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      ${beardPaths[beardStyle]}
      <path d="M57 69 Q64 73 71 69" fill="none" stroke="#9F5F42" stroke-width="1.8" stroke-linecap="round"/>
      ${eyewearPaths[eyewearStyle]}
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function usePersistedState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });
  const setPersisted = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };
  return [state, setPersisted];
}

export function SalonProvider({ children }) {
  const [business, setBusiness] = usePersistedState('pk_salon_business_v2', BUSINESS_INFO);
  const [categories, setCategories] = usePersistedState('pk_salon_categories_v2', SERVICE_CATEGORIES);
  const [services, setServices] = usePersistedState('pk_salon_services_v2', INITIAL_SERVICES);
  const [staff, setStaff] = usePersistedState('pk_salon_staff_v2', INITIAL_STAFF);
  const [gallery, setGallery] = usePersistedState('pk_salon_gallery_v2', INITIAL_GALLERY);
  const [offers, setOffers] = usePersistedState('pk_salon_offers_v2', INITIAL_OFFERS);
  const [bookings, setBookings] = usePersistedState('pk_salon_bookings_v2', INITIAL_BOOKINGS);
  const [dailyPayments, setDailyPayments] = usePersistedState('pk_salon_daily_payments_v1', {});
  const [accounts, setAccounts] = usePersistedState('pk_salon_accounts_v1', {});
  const [customers, setCustomers] = usePersistedState('pk_salon_customers_v2', INITIAL_CUSTOMERS);
  const [reviews, setReviews] = usePersistedState('pk_salon_reviews_v2', INITIAL_REVIEWS);
  const [notifications, setNotifications] = usePersistedState('pk_salon_notifications_v2', INITIAL_NOTIFICATIONS);
  const [customerNotifications, setCustomerNotifications] = usePersistedState('pk_salon_cust_notif_v2', []);
  const [lang, setLang] = usePersistedState('pk_salon_lang', 'en');
  const [servicesSearch, setServicesSearch] = useState('');
  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
  const t = (en, hi) => (lang === 'hi' ? hi : en);

  const [customerUser, setCustomerUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pk_salon_customer');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {
      isLoggedIn: false,
      name: 'Guest Client',
      phone: '',
      email: '',
      avatar: generateAvatarFromName('Guest Client'),
    };
  });

  const updateCustomerUser = (updater) => {
    setCustomerUser((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem('pk_salon_customer', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const [adminUser, setAdminUser] = usePersistedState('pk_salon_admin_v2', {
    isLoggedIn: false,
    name: 'PK Salon Admin',
    email: 'admin@pkhairsalon.in',
    phone: '9238790128',
    role: 'Owner / Manager',
  });

  // Capture ?ref=<phone> once when a new user opens a shared referral link
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = normalizeIndianPhone(params.get('ref') || '');
      if (isValidIndianPhone(ref) && !localStorage.getItem('pk_referred_by')) {
        localStorage.setItem('pk_referred_by', ref);
      }
    } catch {
      // ignore URL/storage errors
    }
  }, []);

  const canUseReferralDiscount = (phoneInput) => {
    const clean = normalizeIndianPhone(phoneInput || customerUser.phone || '');
    if (!clean) return false;
    try {
      const ref = normalizeIndianPhone(localStorage.getItem('pk_referred_by') || '');
      if (!ref || ref === clean) return false;
      if (localStorage.getItem(`pk_referral_used_${clean}`) === 'true') return false;
      const priorBookings = bookings.filter(
        (b) => normalizeIndianPhone(b.customerPhone) === clean && b.status !== 'Cancelled'
      ).length;
      return priorBookings === 0;
    } catch {
      return false;
    }
  };

  const consumeReferralDiscount = (phoneInput) => {
    const clean = normalizeIndianPhone(phoneInput || customerUser.phone || '');
    if (!clean) return;
    try {
      localStorage.setItem(`pk_referral_used_${clean}`, 'true');
    } catch {
      // ignore
    }
  };

  const shareDiscountUnlocked = canUseReferralDiscount(customerUser.phone);
  const unlockShareDiscount = () => {};

  const hasRegisteredAccount = (() => {
    try {
      return localStorage.getItem('pk_has_account') === 'true' || Object.keys(accounts || {}).length > 0;
    } catch {
      return Object.keys(accounts || {}).length > 0;
    }
  })();

  const markAccountCreated = () => {
    try {
      localStorage.setItem('pk_has_account', 'true');
    } catch {
      // ignore storage errors
    }
  };

  const registerCustomerAccount = async ({ fullName, phone, email = '', password, avatar }) => {
    const cleanPhone = normalizeIndianPhone(phone);
    if (!isValidIndianPhone(cleanPhone)) {
      return { ok: false, error: 'Please enter a valid 10-digit Indian mobile number (starting with 6-9).' };
    }
    if (accounts?.[cleanPhone]) {
      return { ok: false, error: 'This mobile number is already registered. Please log in instead.' };
    }

    const apiBase = import.meta.env.VITE_API_URL || '';
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/api/v1/auth/customer/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName, phone: cleanPhone, email, password }),
        });
        if (res.status === 409) {
          return { ok: false, error: 'This mobile number is already registered. Please log in instead.' };
        }
      } catch {
        // Fallback cleanly to local persistence when backend URL is unreachable
      }
    }

    const upperName = String(fullName || `CLIENT ${cleanPhone.slice(-4)}`).trim().toUpperCase();
    const finalAvatar = avatar || generateAvatarFromName(`${upperName}-${cleanPhone}`);
    setAccounts((prev) => ({
      ...prev,
      [cleanPhone]: {
        name: upperName,
        phone: cleanPhone,
        email: email || '',
        password,
        avatar: finalAvatar,
      },
    }));
    markAccountCreated();
    return {
      ok: true,
      account: { name: upperName, phone: cleanPhone, email: email || '', avatar: finalAvatar },
    };
  };

  const checkCustomerPhoneExists = async (phoneInput) => {
    const cleanPhone = normalizeIndianPhone(phoneInput || '');
    if (!isValidIndianPhone(cleanPhone)) {
      return { ok: false, exists: false, phone: cleanPhone };
    }
    if (cleanPhone === '9238790128') {
      return { ok: true, exists: true, isAdmin: true, phone: cleanPhone };
    }

    const apiBase = import.meta.env.VITE_API_URL || '';
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/api/v1/auth/customer/check-phone`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: cleanPhone }),
        });
        if (res.ok) {
          const payload = await res.json();
          const existsInDb = Boolean(payload?.data?.exists);
          if (existsInDb || accounts?.[cleanPhone]) {
            return { ok: true, exists: true, phone: cleanPhone };
          }
          return { ok: true, exists: false, phone: cleanPhone };
        }
      } catch {
        // Fallback to local accounts if backend URL is unreachable
      }
    }

    return { ok: true, exists: Boolean(accounts?.[cleanPhone]), phone: cleanPhone };
  };

  const loginCustomerAccount = async ({ phone, password }) => {
    const cleanPhone = normalizeIndianPhone(phone || '');
    if (!isValidIndianPhone(cleanPhone)) {
      return { ok: false, error: 'Please enter a valid 10-digit Indian mobile number (starting with 6-9).' };
    }
    if (!String(password || '').trim()) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const apiBase = import.meta.env.VITE_API_URL || '';
    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/api/v1/auth/customer/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: cleanPhone, password }),
        });
        if (res.status === 404) {
          return {
            ok: false,
            notFound: true,
            phone: cleanPhone,
            error: 'No account found. Please create your account.',
          };
        }
        if (res.status === 401) {
          return {
            ok: false,
            error: 'Incorrect password. Tap "Forgot Password?" below the password field to reset.',
          };
        }
        if (res.ok) {
          const payload = await res.json();
          const apiCust = payload?.data?.customer;
          const finalName = String(apiCust?.fullName || `CLIENT ${cleanPhone.slice(-4)}`).trim().toUpperCase();
          const finalAvatar = accounts?.[cleanPhone]?.avatar || generateAvatarFromName(`${finalName}-${cleanPhone}`);
          setAccounts((prev) => ({
            ...prev,
            [cleanPhone]: {
              name: finalName,
              phone: cleanPhone,
              email: apiCust?.email || accounts?.[cleanPhone]?.email || '',
              password,
              avatar: finalAvatar,
            },
          }));
          markAccountCreated();
          return {
            ok: true,
            account: {
              name: finalName,
              phone: cleanPhone,
              email: apiCust?.email || '',
              avatar: finalAvatar,
            },
          };
        }
      } catch {
        // Fallback cleanly to local persistence when backend URL is unreachable
      }
    }

    const existingAcc = accounts?.[cleanPhone];
    if (!existingAcc) {
      return {
        ok: false,
        notFound: true,
        phone: cleanPhone,
        error: 'No account found. Please create your account.',
      };
    }

    if (existingAcc.password && existingAcc.password !== password) {
      return {
        ok: false,
        error: 'Incorrect password. Tap "Forgot Password?" below the password field to reset.',
      };
    }

    const finalName = String(existingAcc.name || `CLIENT ${cleanPhone.slice(-4)}`).trim().toUpperCase();
    const finalAvatar = existingAcc.avatar || generateAvatarFromName(`${finalName}-${cleanPhone}`);
    markAccountCreated();
    return {
      ok: true,
      account: {
        name: finalName,
        phone: cleanPhone,
        email: existingAcc.email || '',
        avatar: finalAvatar,
      },
    };
  };

  const resetPasswordByPhone = (phoneInput) => {
    const clean = normalizeIndianPhone(phoneInput || '');
    if (!isValidIndianPhone(clean)) {
      return { ok: false, error: 'Please enter a valid 10-digit mobile number first.' };
    }
    const newPass = `PK${Math.floor(1000 + Math.random() * 9000)}`;
    setAccounts((prev) => ({
      ...prev,
      [clean]: {
        ...(prev[clean] || { name: `CLIENT ${clean.slice(-4)}`, phone: clean }),
        phone: clean,
        password: newPass,
      },
    }));
    return { ok: true, password: newPass, phone: clean };
  };

  const triggerVibration = (pattern = [160, 80, 160]) => {
    try {
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.vibrate === 'function' &&
        (navigator.userActivation ? navigator.userActivation.hasBeenActive : true)
      ) {
        navigator.vibrate(pattern);
      }
    } catch {
      // ignore browser vibration policy errors
    }
  };

  const notifyWithVibrateAndSound = (title, body) => {
    triggerVibration([180, 70, 180, 70, 220]);
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch {
      // ignore audio autoplay blocks
    }
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: '/images/pk-royal-logo.jpg',
          vibrate: [200, 80, 200],
        });
      }
    } catch {
      // ignore notification policy errors
    }
  };

  // Admin-controlled Shop Open / Closed mode: 'auto' | 'open' | 'closed'
  const [shopMode, setShopMode] = useState(() => {
    try {
      return localStorage.getItem('pk_salon_shop_mode') || 'auto';
    } catch {
      return 'auto';
    }
  });

  // Admin-configured Custom QR Code for Token Cards ('auto' | 'image' | 'upi')
  const DEFAULT_TOKEN_QR = {
    mode: 'image',
    imageUrl: defaultPaymentQr,
    upiId: '7974575860@ybl',
    label: 'Scan & Pay • UPI: 7974575860@ybl',
    zoom: 1.55,
    offsetX: 0,
    offsetY: -3,
  };
  const [customTokenQr, setCustomTokenQrState] = useState(() => {
    try {
      const saved = localStorage.getItem('pk_salon_custom_token_qr_v2');
      return saved ? { ...DEFAULT_TOKEN_QR, ...JSON.parse(saved) } : DEFAULT_TOKEN_QR;
    } catch {
      return DEFAULT_TOKEN_QR;
    }
  });
  const setCustomTokenQr = (updater) => {
    setCustomTokenQrState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem('pk_salon_custom_token_qr_v2', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const updateShopMode = (mode) => {
    setShopMode(mode);
    try {
      localStorage.setItem('pk_salon_shop_mode', mode);
    } catch {
      // ignore storage errors
    }
  };

  const isSalonOpen =
    shopMode === 'open' ? true : shopMode === 'closed' ? false : isSalonOpenNow();

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('PREPARING YOUR EXPERIENCE');
  const [previewImage, setPreviewImage] = useState(null);

  const triggerLoading = (msg = 'PREPARING YOUR EXPERIENCE', durationMs = 1250) => {
    setLoadingMessage(msg);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, durationMs);
  };

  const registerCustomerLogin = ({ name, phone, email = '', avatar }) => {
    const cleanPhone = normalizeIndianPhone(phone);
    const upperName = String(name || `CLIENT ${cleanPhone.slice(-4)}`).trim().toUpperCase();
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    setCustomers((prev) => {
      const existing = prev.find((c) => c.phone === cleanPhone);
      if (existing) {
        return [
          {
            ...existing,
            name: upperName || existing.name,
            email: email || existing.email || '',
            avatar: avatar || existing.avatar,
            lastLoginAt: nowStr,
            loginCount: (existing.loginCount || 1) + 1,
          },
          ...prev.filter((c) => c.phone !== cleanPhone),
        ];
      }
      return [
        {
          id: `CUS-${Date.now().toString().slice(-5)}`,
          name: upperName,
          phone: cleanPhone,
          email: email || '',
          avatar: avatar || generateAvatarFromName(name || 'PK'),
          visits: 0,
          loginCount: 1,
          lastLoginAt: nowStr,
          lastVisit: 'Logged in',
        },
        ...prev,
      ];
    });
  };

  const clearAllRecords = () => {
    setBookings([]);
    setCustomers([]);
    setReviews([]);
    setNotifications([]);
  };

  const addBooking = (newBooking) => {
    const slotIdx = TIME_SLOTS_45_MIN.indexOf(newBooking.time);
    const nextSeq =
      bookings.reduce((max, b) => Math.max(max, Number(b.tokenNumber || 0)), 0) + 1;
    const nextToken = slotIdx >= 0 ? slotIdx + 1 : nextSeq;
    const bookingId = `PK-${1000 + bookings.length + 1}`;
    const record = {
      id: bookingId,
      tokenNumber: nextToken,
      duration: 30,
      status: 'Confirmed',
      paymentMethod: 'Cash',
      paymentStatus: 'Pending',
      ...newBooking,
      customerName: String(newBooking.customerName || '').trim().toUpperCase(),
    };
    const cleanPhone = normalizeIndianPhone(record.customerPhone);
    setBookings((prev) => [record, ...prev]);
    setDailyPayments((prev) => {
      const dateKey = record.date || new Date().toISOString().slice(0, 10);
      const existing = prev[dateKey] || {
        date: dateKey,
        count: 0,
        advanceCollected: 0,
        totalAmount: 0,
        upiCount: 0,
        cashCount: 0,
        onlineCount: 0,
      };
      const adv = Number(record.advancePaid || 0);
      const amt = Number(record.price || 0);
      const method = String(record.paymentMethod || 'Cash').toLowerCase();
      return {
        ...prev,
        [dateKey]: {
          ...existing,
          date: dateKey,
          count: existing.count + 1,
          advanceCollected: existing.advanceCollected + adv,
          totalAmount: existing.totalAmount + amt,
          upiCount: existing.upiCount + (method.includes('upi') ? 1 : 0),
          cashCount: existing.cashCount + (method.includes('cash') ? 1 : 0),
          onlineCount: existing.onlineCount + (method.includes('online') ? 1 : 0),
          lastUpdated: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
      };
    });
    setCustomers((prev) => {
      const existing = prev.find((c) => c.phone === cleanPhone);
      if (existing) {
        return prev.map((c) =>
          c.phone === cleanPhone
            ? { ...c, visits: (c.visits || 0) + 1, lastVisit: record.date }
            : c
        );
      }
      return [
        {
          id: `CUS-${Date.now().toString().slice(-5)}`,
          name: record.customerName,
          phone: cleanPhone,
          email: '',
          avatar: generateAvatarFromName(record.customerName),
          visits: 1,
          loginCount: 1,
          lastLoginAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
          lastVisit: record.date,
        },
        ...prev,
      ];
    });
    setNotifications((prev) => [
      {
        id: `not-${Date.now()}`,
        type: record.paymentScreenshot ? 'Advance Payment' : 'New Booking',
        title: record.paymentScreenshot
          ? `Advance Payment ₹${record.advancePaid || 20} — ${record.customerName} (Token #${nextToken})`
          : `Token #${nextToken} Booked (${bookingId})`,
        message: `${record.customerName} (${cleanPhone}) booked ${record.serviceName} with ${record.staffName} on ${record.date} at ${record.time}${
          record.paymentScreenshot
            ? ` • Screenshot sent via ${record.paymentChannel || 'Web'}.`
            : '. (10-min reminder scheduled)'
        }`,
        screenshot: record.paymentScreenshot || null,
        customerName: record.customerName,
        customerPhone: cleanPhone,
        amount: record.price,
        bookingId,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    setCustomerNotifications((prev) => [
      {
        id: `cnot-${Date.now()}`,
        title: `Token #${nextToken} Confirmed!`,
        message: `${record.serviceName} with ${record.staffName} on ${record.date} at ${record.time}. Kripya 5 min pehle aayein.`,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    notifyWithVibrateAndSound(
      record.paymentScreenshot
        ? `Advance Payment ₹${record.advancePaid || 20} — ${record.customerName}`
        : `Token #${nextToken} Booked`,
      `${record.serviceName} with ${record.staffName} on ${record.date} at ${record.time}`
    );
    return record;
  };

  const updateBookingStatus = (id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    setCustomerNotifications((prev) => [
      {
        id: `cnot-st-${Date.now()}`,
        title: `Booking ${id} ${status}`,
        message: `Aapki booking (${id}) ka status ab "${status}" hai.`,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    notifyWithVibrateAndSound(`Booking ${id} ${status}`, `Aapki booking (${id}) ka status ab "${status}" hai.`);
  };

  const rescheduleBooking = (id, newDate, newTime) => {
    const slotIdx = TIME_SLOTS_45_MIN.indexOf(newTime);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              date: newDate,
              time: newTime,
              tokenNumber: slotIdx >= 0 ? slotIdx + 1 : b.tokenNumber,
              status: 'Confirmed',
            }
          : b
      )
    );
    const msg = `Aapki booking (${id}) ko Admin ne ${newDate} at ${newTime} par reschedule kar diya hai.`;
    setCustomerNotifications((prev) => [
      {
        id: `cnot-res-${Date.now()}`,
        title: `Booking ${id} Rescheduled`,
        message: msg,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    notifyWithVibrateAndSound(`Booking ${id} Rescheduled`, msg);
  };

  const addFeedback = ({ customer, service, rating, comment }) => {
    const item = {
      id: `rev-${Date.now()}`,
      customer,
      service: service || 'PK Salon Visit',
      rating: Number(rating),
      comment,
      date: new Date().toISOString().slice(0, 10),
      reply: '',
    };
    setReviews((prev) => [item, ...prev]);
    notifyWithVibrateAndSound(`New ${rating}★ Feedback from ${customer}`, comment);
    setNotifications((prev) => [
      {
        id: `not-rev-${Date.now()}`,
        type: 'Customer Feedback',
        title: `New ${rating}★ Feedback from ${customer}`,
        message: comment,
        time: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    return item;
  };

  // Auto-vibrate & alert customer 10 minutes before their appointment turn
  useEffect(() => {
    const parseSlotMins = (slot) => {
      if (!slot || typeof slot !== 'string') return null;
      const [timePart, period] = slot.split(' ');
      if (!timePart || !period) return null;
      let [h, m] = timePart.split(':').map(Number);
      if (period === 'PM' && h !== 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      return h * 60 + m;
    };

    const checkUpcomingTurns = () => {
      const now = new Date();
      const todayIso = now.toISOString().slice(0, 10);
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const userPhone = normalizeIndianPhone(customerUser.phone || '');

      bookings.forEach((b) => {
        if (b.date !== todayIso || b.status !== 'Confirmed') return;
        if (userPhone && normalizeIndianPhone(b.customerPhone) !== userPhone) return;
        const slotMins = parseSlotMins(b.time);
        if (slotMins === null) return;
        const diff = slotMins - nowMins;
        if (diff > 0 && diff <= 10) {
          const alertKey = `pk_10min_alert_${b.id}`;
          try {
            if (localStorage.getItem(alertKey) === 'true') return;
            localStorage.setItem(alertKey, 'true');
          } catch {
            // ignore storage errors
          }
          const title = `10 Min Left! Token #${b.tokenNumber}`;
          const msg = `Aapka number (${b.time}) 10 minute me aane wala hai. Jaldi PK Hair Salon aayein!`;
          notifyWithVibrateAndSound(title, msg);
          setCustomerNotifications((prev) => [
            {
              id: `cnot-10m-${b.id}`,
              title,
              message: msg,
              time: 'Just now',
              read: false,
            },
            ...prev,
          ]);
        }
      });
    };

    checkUpcomingTurns();
    const timer = setInterval(checkUpcomingTurns, 20000);
    return () => clearInterval(timer);
  }, [bookings, customerUser.phone]);

  return (
    <SalonContext.Provider
      value={{
        business,
        setBusiness,
        categories,
        setCategories,
        services,
        setServices,
        staff,
        setStaff,
        gallery,
        setGallery,
        offers,
        setOffers,
        bookings,
        setBookings,
        dailyPayments,
        setDailyPayments,
        addBooking,
        updateBookingStatus,
        rescheduleBooking,
        accounts,
        setAccounts,
        hasRegisteredAccount,
        markAccountCreated,
        registerCustomerAccount,
        checkCustomerPhoneExists,
        loginCustomerAccount,
        resetPasswordByPhone,
        servicesSearch,
        setServicesSearch,
        canUseReferralDiscount,
        consumeReferralDiscount,
        customers,
        setCustomers,
        reviews,
        setReviews,
        addFeedback,
        notifications,
        setNotifications,
        customerNotifications,
        setCustomerNotifications,
        lang,
        setLang,
        toggleLang,
        t,
        customerUser,
        setCustomerUser: updateCustomerUser,
        adminUser,
        setAdminUser,
        shareDiscountUnlocked,
        unlockShareDiscount,
        triggerVibration,
        shopMode,
        setShopMode: updateShopMode,
        isSalonOpen,
        isLoading,
        loadingMessage,
        triggerLoading,
        registerCustomerLogin,
        clearAllRecords,
        customTokenQr,
        setCustomTokenQr,
        previewImage,
        setPreviewImage,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
