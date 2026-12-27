# PK HAIR SALON — Royal Luxury Men's Grooming & Digital Token Platform

**PK HAIR SALON** is a full-stack, mobile-first men's salon web application, PWA, and admin management system built for **PK Hair Salon** (Turpura, Bastar, Chhattisgarh — Near Ram Mandir).

---

## Business Details

- **Business Name**: PK HAIR SALON
- **Location**: Turpura, Bastar, Chhattisgarh, India (Near Ram Mandir)
- **Opening Hours**: 9:00 AM – 9:00 PM (with Admin live Open/Closed override)
- **Currency**: INR (₹)
- **Slot Duration**: 45 minutes per person

---

## Key Features

### Customer Web App & PWA (`frontend/`)
- **Royal Luxury Branding & UI**: Soft navy-blue gradient pages, deep black & metallic gold token cards, and the official **PK HAIR SALON** Royal Gold Circular Logo across the app, favicon, and installable PWA manifest.
- **White Blurred Orbit LoadingScreen**: Seamless 360° rotating airplane-around-the-globe SVG animation over a translucent blurred white backdrop (`bg-white/75 backdrop-blur-md`).
- **Smart Login & Auto-Generated Cartoon Avatars**:
  - Strict 10-digit Indian mobile number validation (`6–9` prefix).
  - Automatic uppercase name formatting across all forms.
  - Unique SVG cartoon avatar generator (combining hairstyles, skin tones, beards, eyewear, outfits, and backgrounds).
  - **3-Second Royal Profile Welcome** with Confetti Celebration Launcher and Hindi greeting (*"आपका हमारे सैलून में स्वागत है!"*), plus direct **Install PK HAIR SALON** PWA prompt.
- **Interactive Home Page**:
  - Vivid auto-sliding salon hero showcase with user greeting pill.
  - Quick Rate & Slot strip (**Hair Cutting ₹60**, **Hair & Beard ₹150**, **Dedicated Slot 45 Min**).
  - **Live Queue** (*Currently Cutting* + *Today's Token Queue* + *10-Min Turn SMS & Vibrate Alert*) — automatically hidden when the shop is closed.
  - **Master Barbers** (**PRAHLAD SEN** & **NIRMAL SEN**) with clickable blurred full-image preview, **Instagram (`@__.prahlad.__07`)**, **Share & Get 10% OFF (`PKSHARE10`)**, **Google Map**, and **Customer Feedback**.
- **7-Step 45-Min Token Booking System**:
  - Categorized Morning / Afternoon / Evening time slots with **Time-Slot-Based Token Numbers** (`09:00 AM = Token #1`, `09:45 AM = Token #2`, etc.).
  - Real-time double-booking prevention showing who booked occupied slots.
  - **Flip-to-Reveal QR Token Card**: Royal Black & Gold Token Card on the front; click/tap to flip and reveal the scannable QR Code on the back.
  - **PNG Token Download**, **Print Token**, **WhatsApp Token Share**, and **1-Click Book Again**.
- **Today / Tomorrow (Red) / Saved Date History**:
  - Today's active tokens appear first; advance/tomorrow bookings are highlighted in **Red**; past/completed/cancelled tokens are preserved by date in **Saved History**.
- **Bilingual `EN / हिं` Toggle & Notification Bell**:
  - Switch between English and Hinglish anytime from the top header.
  - Ringing, glowing, and vibrating notification bell for booking updates.

### Admin Panel (`/admin`)
- **Front Overview KPI Dashboard**: 6 live KPI cards (*Total Bookings*, *Today's Slots*, *Customer Logins*, *Active Services*, *Total Revenue*, *Pending Queue*) + side-by-side **Upcoming Appointments** and **Customer Logins** cards with avatars.
- **Shop Open / Closed ON-OFF Toggle**: 1-click switch in the Admin header & Settings (*Turn ON*, *Turn OFF*, or *Auto 9 AM–9 PM*) synced live with the customer website.
- **Full Booking & Walk-in Management**: Quick **Walk-in Token Generator**, *Confirm*, *Start Cutting (In Progress)*, *Complete*, *Cancel*, *Delete*, *View Token & QR*, *Download PNG*, and *Print Receipt*.
- **Custom Token QR Code with Zoom & Position Fix**: Upload your own UPI/Shop QR image (defaulting to the configured PhonePe/UPI QR) or enter a UPI ID, with live **Zoom (`1.0x–2.5x`)**, **Left/Right**, and **Up/Down** crop controls.
- **Staff & Service Management**: Upload custom staff/service photos, adjust staff photo **Zoom & Position**, toggle active status, and edit pricing/durations — permanently persisted.
- **2-Step Double Confirmation**: Critical actions (`Clear All`, `Delete Booking`) require a 2-step confirmation (`1/2` -> `⚠️ Final Check 2/2`) to prevent accidental data loss.
- **Ringing & Glowing Admin Notification Bell**: Continuously rings and glows on new customer feedback, messages, or bookings until marked read.

### Backend API (`src/` & `prisma/`)
- **Node.js + Express.js + PostgreSQL + Prisma ORM** REST API.
- JWT Authentication with Refresh Token Rotation, RBAC (`SUPER_ADMIN`, `MANAGER`, `RECEPTIONIST`, `STAFF`), Helmet, CORS allowlist, Rate Limiting, Zod Validation, Winston Logging, and Swagger/OpenAPI docs.
- PostgreSQL `Serializable` transaction booking concurrency protection.
- Razorpay payment verification & webhook signature validation + WhatsApp Business Cloud API integration.
- Automated Jest unit, API, security, and PostgreSQL integration tests.

---

## Technology Stack

- **Frontend**: React.js, Vite, Tailwind CSS, React Router DOM, Lucide React, `qrcode`, `canvas-confetti`, PWA Service Worker (`sw.js`)
- **Backend**: Node.js, Express.js, PostgreSQL, Prisma ORM, JWT, `bcryptjs`, Zod, Helmet, Winston, Multer, Swagger, Jest

---

## Project Structure

```text
.
├── frontend/                 # React + Vite + Tailwind CSS PWA Frontend
│   ├── public/               # manifest.webmanifest, sw.js, _redirects, images/
│   ├── src/
│   │   ├── assets/           # Royal Logo & Payment QR assets
│   │   ├── components/       # Reusable UI, TokenCard, LoadingScreen, ErrorBoundary
│   │   ├── context/          # SalonContext (state, persistence, avatar, notifications, i18n)
│   │   ├── data/             # Services, staff, categories, business metadata
│   │   ├── layouts/          # CustomerLayout & AdminLayout
│   │   ├── pages/            # Customer & Admin pages
│   │   ├── routes/           # AppRoutes
│   │   └── utils/            # PNG Token generator & downloader
│   └── vercel.json           # SPA rewrite config for Vercel
├── prisma/                   # Prisma schema, migrations & idempotent seed
├── src/                      # Express backend (controllers, services, routes, middleware)
├── tests/                    # Jest unit, security & PostgreSQL integration tests
├── docs/                     # DEPLOYMENT.md & BACKUP_AND_RECOVERY.md
├── Dockerfile
├── docker-compose.yml
└── render.yaml
```

---

## Quick Start

### 1. Run Frontend Locally
```bash
cd frontend
npm install
npm run dev
```
Build for production:
```bash
cd frontend
npm run build
```

### 2. Run Backend Locally
```bash
cp .env.example .env
# Configure DATABASE_URL, JWT secrets, and optional Razorpay / WhatsApp credentials in .env
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

---

## Deployment

- **Frontend (Vercel / Netlify)**:
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - SPA routing is pre-configured via `frontend/vercel.json` and `frontend/public/_redirects`.
- **Backend (Render / Docker)**:
  - See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [render.yaml](render.yaml) / [Dockerfile](Dockerfile).
