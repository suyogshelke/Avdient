# AVDIENT

**Building beyond possibilities.**  
Official website & full-stack Cloudflare Pages platform for **AVDIENT** — software development, AI integration, SaaS products, and intelligent business automation.

## Tech Stack

- **Frontend:** React 19 + Vite + React Router
- **Styling:** Tailwind CSS v4 (Pure Architectural White, Electric Blue & Ice-Glass surfaces)
- **3D & Motion:** Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`) + Motion + GSAP (`ScrollTrigger`)
- **Backend API:** Cloudflare Pages Functions (`functions/api/[[path]].ts` → `worker/index.ts`) with Zod validation & structured JSON logging
- **Database:** Cloudflare D1 (SQLite) with migrations in `migrations/`
- **Deployment:** GitHub + Cloudflare Pages (`avdient.pages.dev`)

## Pages

- **Home (`/`)** — Company introduction, *"Building beyond possibilities."* hero with interactive 3D glass prism, core services overview, GSAP engineering blueprint, featured projects (**CiviGo**, **SubTrack**), and Contact CTA
- **Services (`/services`)** — Web Development, Custom Software, Mobile Applications, AI Integration, SaaS Development, and Business Automation
- **Our Work (`/work`)** — Case studies for **CiviGo**, **SubTrack**, **NexaPulse AI**, and **FlowLedger** with interactive architecture modal
- **About Us (`/about`)** — Company Vision, Mission, Operating Principles, and Founders & Leadership
- **Contact (`/contact`)** — Full project enquiry form persisted to Cloudflare D1 via `POST /api/contact`, direct business email, and social links

## Project Structure

```text
avdient/
├── functions/
│   └── api/[[path]].ts   # Cloudflare Pages Functions catch-all API handler
├── migrations/
│   └── 0001_init.sql
├── public/
│   ├── images/
│   ├── favicon.svg
│   └── logo.svg
├── src/
│   ├── components/       # Navbar, Footer, Button, GlassCard, Hero3DScene, ServiceCard, ProjectCard, ProjectModal
│   ├── data/siteConfig.js# Centralized company info, founders, services, and case studies
│   ├── pages/            # Home, Services, OurWork, About, Contact
│   ├── sections/         # Hero, Services, EngineeringProcess, Projects, Contact
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── worker/
│   ├── index.ts          # API router & D1 handlers (/api/health, /api/contact)
│   └── index.test.ts     # Workers runtime Vitest suite
├── wrangler.jsonc
└── vite.config.js
```

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Apply the D1 database migration locally:
   ```bash
   npm run db:migrate:local
   ```
3. Preview the full-stack Cloudflare Pages site + Functions + D1 locally:
   ```bash
   npm run dev:pages
   ```
   Or run `npm run dev` alongside `npx wrangler pages dev ./dist` for Vite HMR proxying `/api/*`.

## Scripts

- `npm run dev` — Start Vite frontend dev server
- `npm run dev:pages` — Build client and run local Cloudflare Pages + Functions + D1 dev server
- `npm run build` — Build static client bundle into `dist/`
- `npm run test:worker` — Run API runtime + D1 tests with Vitest
- `npm run typecheck:worker` — Typecheck Worker & Pages Functions TypeScript code
- `npm run cf-typegen` — Regenerate `worker-configuration.d.ts` from `wrangler.jsonc`

## Deploying to Cloudflare Pages (`avdient.pages.dev`)

- **Option A — Cloudflare Dashboard (GitHub Auto-Deploy):**
  - Go to **Workers & Pages → Create → Pages → Connect to Git**
  - Select `suyogshelke/Avdient` (`main` branch), Build command `npm run build`, Build output directory `dist`
- **Option B — Wrangler CLI:**
  ```bash
  npx wrangler pages deploy
  ```
