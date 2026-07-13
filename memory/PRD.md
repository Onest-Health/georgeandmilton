# George & Milton — Product Requirements

## Original problem statement
Design a premium, modern website for George & Milton, a global HR, People Practices, and Culture advisory firm. Communicate trust, intelligence, leadership, global expertise. Aesthetic inspired by SpaceX, Apple, McKinsey, Stripe. Black & white primary with restrained deep-blue accent. Elegant, editorial, cinematic.

## User choices
- Contact form: **Resend** email delivery (with MongoDB persistence as fallback)
- Contact details: placeholders (`hello@georgeandmilton.com`, LinkedIn placeholder)
- Hero: curated stock corporate video (Mixkit)
- Team photos: **elegant monogram cards** (initials only, no portraits)
- Testimonial: text-only, no logo
- Award-worthy Awwwards-tier art direction, framer-motion + Lenis smooth scroll, masked line reveals, editorial marquee, numbered manifesto chapters

## Architecture
- Backend: FastAPI (`/api` prefix), MongoDB (motor), Resend SDK for transactional email.
- Frontend: React 19, Tailwind, Framer Motion, Lenis, react-fast-marquee, lucide-react icons, sonner toasts.
- Design tokens: dark mode (#050505 ink), signal blue `#0055FF`, Cabinet Grotesk headings, IBM Plex Sans body, Playfair Display serif accents.

## Sections implemented (2026-07-13)
1. Sticky Nav — scroll-solidifies with blur, mobile menu.
2. Hero — cinematic video, masked line reveal headline (immediate), parallax + grid overlay + ticker strip.
3. About — sticky left intro + numbered manifesto chapters (01/02/03) with serif ornament numerals.
4. Editorial Marquee — kinetic slow marquee (People / Culture / Leadership …), stroke-text alternation.
5. Core Team — 6 monogram cards, giant background initials, hover → signal blue accent + corner marks.
6. Services — Talent Advisory + Culture & Leadership two-column, numbered list items with chevrons.
7. Industries — bordered icon grid (11 items, lucide icons), animated closing statement + Blue CTA.
8. Testimonial — massive serif quote mark, editorial blockquote, attribution row.
9. Final CTA — animated blue-drift radial gradient, dark form (Name/Email/Company/Message) → `POST /api/contact` → Resend + MongoDB.
10. Footer — logo, nav, contact tokens, locations line.

## API surface
- `GET /api/` — health
- `POST /api/contact` — persist inquiry to MongoDB `contact_inquiries`; if `RESEND_API_KEY` present, send admin email via Resend (`ADMIN_EMAIL`, `SENDER_EMAIL`)
- `GET /api/contact` — list inquiries (admin/debug)
- `GET/POST /api/status` — legacy status check

## Env keys (backend/.env)
- `MONGO_URL`, `DB_NAME`, `CORS_ORIGINS` (protected)
- `RESEND_API_KEY` (empty until user provides) — gracefully skips send if missing
- `SENDER_EMAIL` (default `onboarding@resend.dev`)
- `ADMIN_EMAIL` (default `hello@georgeandmilton.com`)

## Backlog / P1
- P1: Real Resend key + verified domain (SENDER_EMAIL + ADMIN_EMAIL replacement)
- P1: Real contact email/phone/LinkedIn placeholders
- P2: Admin dashboard for `contact_inquiries`
- P2: SEO — sitemap.xml, structured JSON-LD Organization schema
- P2: Meta Open Graph image, favicon suite
- P2: /privacy and /terms micro-pages
- P3: Case-study section (client stories carousel)
- P3: Journal/insights blog with MDX

## Personas
- Founders/CEOs of scaling startups needing leadership hiring & culture design.
- CHROs of mid-market and legacy businesses undergoing transformation.
- GCC/PE-backed operators requiring executive search and workforce planning.
