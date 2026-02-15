# Travel Booking

Full-stack travel booking application (no payment). React 18 + Node.js + Express + MySQL.

## Features

- **Auth**: JWT + bcrypt, roles (user / admin). Public signup → user; admin via seed. **Email OTP verification** on signup (6-digit OTP, 10 min expiry); login blocked until verified. Strong password (8+ chars, upper, lower, number, special). Rate limit on OTP endpoints.
- **Packages**: CRUD with image upload (Multer), itinerary, pricing, discount, seats.
- **Bookings**: No payment. Check seats, reduce inventory, unique reference, email to customer + admin. Status: PENDING → CONFIRMED → **COMPLETED** (admin can mark completed; customer receives “Trip completed” email with review prompt).
- **Admin CRM**: Dashboard (KPIs: users, bookings, **total revenue**, active packages; recent bookings with status filter), package management, booking management (confirm/cancel/**complete**, export CSV), user management (activate/deactivate; **super admin** can change user role via `PATCH /api/admin/users/:id/role`).
- **Emails**: Welcome (HTML), OTP, booking confirmation (HTML), trip completed (HTML), admin alert. All use Nodemailer and env SMTP.
- **Security**: Helmet, rate limit on auth and OTP, validation, CORS from env.

## Prerequisites

- Node.js 18+
- MySQL 8+

## Setup

### 1. Database

Create a MySQL database:

```sql
CREATE DATABASE travel_booking CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd server
cp .env.example .env
# Edit .env: DB_*, JWT_SECRET, SMTP_*, CORS_ORIGIN, etc.
npm install
npm run dev
```

Server runs at `http://localhost:5000`.

### 3. Seed admin & packages

```bash
npm run seed:admin    # from project root, or: cd server && node scripts/seedAdmin.js
npm run seed:packages
```

Admin defaults: `ADMIN_EMAIL=admin@travel.com`, `SEED_ADMIN_PASSWORD=Admin@123`. Override with env vars.

### 4. Frontend

```bash
cd client
echo "VITE_API_URL=http://localhost:5000" > .env
npm install
npm run dev
```

App runs at `http://localhost:3000`. Vite proxies `/api` and `/uploads` to the backend.

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` (root) | Run backend + frontend concurrently |
| `npm run server` | Backend only (nodemon) |
| `npm run client` | Frontend only (Vite) |
| `npm run seed:admin` | Create/update admin user |
| `npm run seed:packages` | Seed sample packages |
| `npm run seed:reset` | Reset DB (force sync, drops tables) |
| `npm start` (root) | Run backend only (production) |

## Production

- **Backend**: Set `NODE_ENV=production`, configure `.env` (DB, JWT_SECRET, SMTP, CORS_ORIGIN). Use PM2: `pm2 start ecosystem.config.cjs` (from `server/`).
- **Frontend**: Set `VITE_API_URL` to your API base (e.g. `https://api.yourdomain.com`). Build: `npm run build`; serve `dist/` with Nginx or any static host.
- **Nginx**: Reverse proxy to Node (e.g. `proxy_pass http://127.0.0.1:5000`) for API and `/uploads`.

## Environment (server)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 5000) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | MySQL |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | JWT |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_EMAIL` | Nodemailer |
| `CORS_ORIGIN` | Allowed origins (comma-separated) |
| `RATE_LIMIT_AUTH` | Max requests per 15 min for login/register |

## Image upload

- Stored in `server/uploads/packages/`.
- Allowed: jpg, jpeg, png, webp. Max 5MB.
- URL: `{API_BASE}/uploads/packages/{filename}`.
