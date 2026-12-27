# PK Hair Salon — Cloud Deployment Guide

## 1. Architecture Overview
- **Runtime**: Node.js 22+ / Express.js
- **Database**: PostgreSQL 16 + Prisma ORM (`prisma/schema.prisma`)
- **Documentation**: OpenAPI / Swagger UI served at `/api-docs`
- **Health Check**: `GET /health` (verifies HTTP server + PostgreSQL `SELECT 1`)

## 2. External Credentials Required Before Production Launch
The backend enforces server-side credential isolation. Supply these via environment variables (never commit `.env` to git):
1. **PostgreSQL Cloud Database**: `DATABASE_URL` (e.g., Render Managed PostgreSQL, Neon, Supabase, or AWS RDS with `?sslmode=require`)
2. **JWT Secrets**: `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (64+ char random hex strings)
3. **WhatsApp Business Cloud API (Meta)**:
   - `WHATSAPP_PHONE_NUMBER_ID`
   - `WHATSAPP_ACCESS_TOKEN`
   - `WHATSAPP_WEBHOOK_VERIFY_TOKEN`
   - `WHATSAPP_APP_SECRET` (required for `X-Hub-Signature-256` webhook validation)
4. **Payment Gateway (Razorpay)**:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET` (required for server-side HMAC-SHA256 verification)
   - `RAZORPAY_WEBHOOK_SECRET`
5. **SMTP (Password Reset Emails)**:
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
6. **CORS**:
   - `ALLOWED_ORIGINS` (comma-separated list of your Customer Website, Mobile, Tablet, and Desktop Admin Dashboard origins)

## 3. Deploying to Render (Recommended)
1. Push this repository to GitHub/GitLab.
2. Connect the repository in Render using the included `render.yaml` Blueprint.
3. Render provisions `pk-hair-salon-db` (PostgreSQL) and `pk-hair-salon-api` (Web Service) with automatic HTTPS and health checks at `/health`.
4. Set the external integration secrets (`WHATSAPP_*`, `RAZORPAY_*`, `ALLOWED_ORIGINS`) in the Render Dashboard.
5. Run the initial seed once via Render Shell:
   ```bash
   npm run prisma:seed
   ```

## 4. Deploying via Docker / VPS (Nginx + Let's Encrypt HTTPS)
1. Copy `.env.example` to `.env` and fill in production values.
2. Start the stack:
   ```bash
   docker compose up -d --build
   ```
3. Place Nginx or Caddy in front of port `5000` with TLS 1.2/1.3 (HTTPS) and forward `X-Forwarded-For` / `X-Forwarded-Proto` (`app.set('trust proxy', 1)` is already enabled).

## 5. Post-Deployment Verification
- Verify health: `curl https://api.pkhairsalon.com/health`
- Verify Swagger docs: `https://api.pkhairsalon.com/api-docs`
- Change the seeded Super Admin password immediately after first login.
