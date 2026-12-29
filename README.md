# AVDIENT

**Building beyond possibilities.**  
Official website & full-stack Cloudflare Workers platform for **AVDIENT** — software development, AI integration, SaaS products, and intelligent business automation.

## Tech Stack

- **Frontend:** React 19 + Vite + React Router
- **Styling:** Tailwind CSS v4 (Pure Architectural White, Electric Blue & Ice-Glass surfaces)
- **3D & Motion:** Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`) + Motion + GSAP (`ScrollTrigger`)
- **Backend API:** Cloudflare Workers (`worker/index.ts`) with Zod validation & structured JSON logging
- **Database:** Cloudflare D1 (SQLite) with migrations in `migrations/`
- **Deployment:** GitHub + Cloudflare Workers (with Workers Static Assets SPA routing)

## Pages

- **Home (`/`)** — Company introduction, *"Building beyond possibilities."* hero with interactive 3D glass prism, core services overview, GSAP engineering blueprint, featured projects (**CiviGo**, **SubTrack**), and Contact CTA
- **Services (`/services`)** — Web Development, Custom Software, Mobile Applications, AI Integration, SaaS Development, and Business Automation
- **Our Work (`/work`)** — Case studies for **CiviGo**, **SubTrack**, **NexaPulse AI**, and **FlowLedger** with interactive architecture modal
- **About Us (`/about`)** — Company Vision, Mission, Operating Principles, and Founders & Leadership
- **Contact (`/contact`)** — Full project enquiry form persisted to Cloudflare D1 via `POST /api/contact`, direct business email, and social links

## Project Structure

```text
avdient/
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
│   ├── index.ts          # Cloudflare Worker API (/api/health, /api/contact)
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
3. Start the full-stack Vite + Cloudflare Workers dev server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Vite + Cloudflare Workers dev environment
- `npm run build` — Build Worker & Client production bundles into `dist/`
- `npm run test:worker` — Run Workers runtime + D1 tests with Vitest
- `npm run typecheck:worker` — Typecheck Worker TypeScript code
- `npm run cf-typegen` — Regenerate `worker-configuration.d.ts` from `wrangler.jsonc`

## Deploying to Cloudflare

1. Create your production D1 database once:
   ```bash
   npx wrangler d1 create avdient-db
   ```
2. Replace `database_id` in `wrangler.jsonc` with the UUID printed by Wrangler.
3. Apply migrations to the remote D1 database:
   ```bash
   npx wrangler d1 migrations apply avdient-db --remote
   ```
4. Build and deploy:
   ```bash
   npm run deploy
   ```

