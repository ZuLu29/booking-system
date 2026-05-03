# Villa El Dantess — Booking System

Production-ready villa booking system para sa **Villa El Dantess, Puerto Princesa City**. Mobile-first user booking + desktop admin dashboard.

## Tech Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: Supabase PostgreSQL via Prisma ORM
- **Auth**: Supabase Auth (Email magic link + Google OAuth)
- **Email**: Resend (booking confirmations)
- **Hosting**: Vercel (free tier)
- **Currency/Locale**: PHP (₱) / Asia/Manila

## Features

### User-facing (mobile-responsive)
- Landing page with hero, featured rooms, features
- Room listings (`/rooms`)
- Booking flow with date picker, guest details, real-time price calculation
- Booking confirmation with reference code
- Payment instructions (GCash / Bank Transfer) with proof-of-payment submission
- Magic link + Google OAuth login

### Admin (desktop dashboard, `/admin`)
- Dashboard with stats (bookings, revenue, occupancy)
- Bookings management (confirm, reject, check-in/out)
- Rooms CRUD
- Payments verification
- Audit logs

## Quick Start (Local Development)

### 1. Install dependencies

```bash
npm install
```

### 2. Setup Supabase (libre)

1. Pumunta sa [https://supabase.com](https://supabase.com), mag-sign up
2. Create new project (pumili ng region pinakamalapit — e.g., Singapore)
3. Hintayin mag-provision (2-3 mins)
4. Get credentials:
   - **Settings → API**: copy `Project URL`, `anon key`, at `service_role key`
   - **Settings → Database → Connection string**:
     - **URI (Connection pooling)**: use para sa `DATABASE_URL`
     - **URI (Direct connection)**: use para sa `DIRECT_URL`

### 3. Setup Resend (libre — 3000 emails/month)

1. Pumunta sa [https://resend.com](https://resend.com), mag-sign up
2. **API Keys → Create API Key**, copy value
3. Para makapag-send gamit custom domain, i-verify ang domain mo (optional — pwede munang gamitin `onboarding@resend.dev` for testing)

### 4. Configure environment

```bash
cp .env.example .env.local
```

Punan ang `.env.local` gamit Supabase + Resend credentials mo.

### 5. Database migration

```bash
npx prisma db push
npm run db:seed
```

Nagseed ito ng 3 sample rooms: Sunset Villa, Garden Cottage, Family Suite.

### 6. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 7. Make yourself admin

Pagkatapos mag-sign up (via `/login`), i-update ang role sa database:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your@email.com';
```

Pwede mong gawin sa Supabase dashboard → Table Editor → User table.

Access admin sa [http://localhost:3000/admin](http://localhost:3000/admin).

## Google OAuth Setup (Optional)

1. [Google Cloud Console](https://console.cloud.google.com) → Create OAuth credentials
2. Authorized redirect URI: `https://<your-project>.supabase.co/auth/v1/callback`
3. Sa Supabase: **Authentication → Providers → Google** → paste Client ID + Secret

## Deploy sa Vercel (libre)

1. Push code sa GitHub repo
2. [Vercel](https://vercel.com) → New Project → Import repo
3. **Environment Variables**: paste lahat mula `.env.local`
   - Update `NEXT_PUBLIC_APP_URL` to your Vercel URL
4. Deploy

**Post-deploy:**
- Sa Supabase → **Authentication → URL Configuration**:
  - Site URL: `https://your-app.vercel.app`
  - Redirect URLs: add `https://your-app.vercel.app/api/auth/callback`

## Project Structure

```
app/
  (booking)/          # Public user pages — mobile responsive
    page.tsx           # Landing
    rooms/             # Room listings
    book/              # Booking form
    booking/[ref]/     # Booking confirmation + payment
  (admin)/            # Admin pages — sidebar layout
    admin/
      page.tsx         # Dashboard
      bookings/        # Bookings management
      rooms/           # Rooms CRUD
      payments/        # Payments verification
  api/                # API routes
    bookings/          # Create booking
    payments/          # Submit payment
    admin/             # Admin-only endpoints
    auth/              # Supabase auth callback
  login/              # Sign-in page
components/
  ui/                 # shadcn/ui primitives
  booking/            # BookingForm, PaymentUpload
  admin/              # BookingActions, VerifyPaymentButton
lib/
  db.ts               # Prisma client
  supabase.ts         # Supabase client
  email.ts            # Resend email helpers
  auth.ts             # Session + role helpers
  utils.ts            # formatPHP, calculateBookingTotal, etc.
  validations.ts      # Zod schemas
prisma/
  schema.prisma       # Database schema
  seed.ts             # Sample data
```

## Payment Details

Bookings require a **reservation fee** (default 50% via `NEXT_PUBLIC_RESERVATION_FEE_PERCENT`). Guests submit proof-of-payment (GCash receipt / bank transfer screenshot) via image URL. Admin verifies sa `/admin/payments`.

**Upgrade path** (later): setup Supabase Storage bucket para sa direct image upload (instead ng paste URL).

## Customization

- **Change sample rooms**: edit `prisma/seed.ts`, re-run `npm run db:seed`
- **Currency format**: edit `formatPHP` sa `lib/utils.ts`
- **Reservation percent**: edit `NEXT_PUBLIC_RESERVATION_FEE_PERCENT` sa env
- **Theme colors**: edit CSS variables sa `app/globals.css`
- **Payment options**: edit `NEXT_PUBLIC_GCASH_*` at `NEXT_PUBLIC_BANK_*` sa env

## Mga Kailangan Pa (Future Enhancements)

- [ ] Supabase Storage para sa photos + payment proofs (direct upload)
- [ ] Calendar view sa admin (FullCalendar or react-big-calendar)
- [ ] Availability calendar sa booking form (highlight booked dates)
- [ ] SMS notifications (Semaphore or Movider for PH)
- [ ] Room photo gallery page
- [ ] Guest reviews
- [ ] Export bookings to CSV/Excel

## Troubleshooting

- **"Cannot find module"** errors on save: run `npm install` first
- **Prisma Client errors**: run `npx prisma generate`
- **Database connection fails**: verify `DATABASE_URL` format (use pooled URL, password URL-encoded)
- **Emails not sending**: verify `RESEND_API_KEY`, check Resend dashboard for delivery logs

## License

Private project for Villa El Dantess.
