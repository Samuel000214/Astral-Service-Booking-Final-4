# ASTRAL Platform

## Overview

ASTRAL is a full-stack service booking and e-commerce platform with three role-based dashboards (Customer, Admin, Technician) and a public-facing homepage.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Frontend**: React 19 + Vite + Tailwind CSS + Framer Motion
- **Auth**: Custom JWT (HMAC-SHA256)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express 5 API server
│   └── astral/             # React 19 + Vite frontend (served at /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
└── package.json
```

## Features

### Public Homepage (/)
1. HeroSection — Brand, tagline, CTAs
2. StatsScrollSection — Animated stats (500+ repairs, 98% satisfaction, etc.)
3. FeaturedServicesSection — Service cards with booking CTAs
4. WebsiteDevValuePropSection — 4-pillar value proposition
5. LatestBlogSection — 3 latest blog posts
6. TestimonialsSection — Animated testimonial cards

### Authentication
- `/login` — Email/password login
- `/register` — Register with role selection (Customer/Technician)
- JWT stored in `localStorage` as `astral_token`

### Customer Dashboard (/dashboard/customer)
- Overview, My Bookings, New Booking (one-tap), Marketplace, My Orders, Chat, Settings

### Admin Dashboard (/dashboard/admin)
- Analytics, Users, Services, Products, Bookings, Orders, Blog, Testimonials

### Technician Dashboard (/dashboard/technician)
- Overview, Job Board, My Jobs, Earnings, Chat

## Design System
- **Colors**: White (#FFFFFF) bg, Ghost White (#F8F9FA), Slate Grey (#64748B), Primary Blue (#0066FF)
- **Typography**: Inter (sans-serif), JetBrains Mono (monospace)
- **Animations**: Framer Motion scroll-triggered animations
- **Charts**: Recharts (admin dashboard)
- No dark mode

## Database Schema (Drizzle ORM)
Tables: `users`, `services`, `bookings`, `products`, `orders`, `order_items`, `conversations`, `conversation_participants`, `messages`, `blog_posts`, `testimonials`

## Backend Routes
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user
- `GET/POST /api/services` — Service catalog
- `GET/POST/PATCH /api/bookings` — Service bookings
- `GET/POST /api/products` — Product catalog
- `GET/POST/PATCH /api/orders` — E-commerce orders
- `GET/POST /api/chat/conversations` — Chat conversations
- `GET/POST /api/chat/conversations/:id/messages` — Messages
- `GET/POST /api/blog` — Blog posts
- `GET/POST /api/testimonials` — Testimonials
- `POST /api/payments/verify` — Payment proof submission
- `GET /api/analytics/overview` — Admin analytics

## Demo Accounts
- Admin: `admin@astral.com` / `admin123`
- Technician: `tech1@astral.com` / `tech123`
- Customer: `customer1@astral.com` / `customer123`

## Booking Status Values
Valid statuses (enum): `pending` → `assigned` → `in_progress` → `completed` / `cancelled`
- "assigned" means a technician has been linked to the booking (was incorrectly "confirmed" in old UI code — now fixed)

## API Data Enrichment
The bookings API (`GET /api/bookings`) enriches each record with:
- `customer: { id, name, email }` — from users table
- `service: { id, title, category }` — from services table
- `technician: { id, name, email }` — from users table

The orders API (`GET /api/orders`) enriches each record with:
- `customer: { id, name, email }` — from users table
- `items[].name` — product title from products table
- `items[].product: { id, title, imageUrl }` — from products table

## Payment Flow
- GCash: Show QR + exact amount → customer uploads proof → OCR-assisted verification → admin approves
- Cash/Bank Transfer: Upload proof document
- No transaction fees (manual verification flow)

## Mobile
- Responsive sidebar collapses to bottom tab bar on mobile (<768px)
- Safe area insets for iOS notch
- 44×44px minimum touch targets
