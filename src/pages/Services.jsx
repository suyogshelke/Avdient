import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Layers3 } from 'lucide-react';
import Button from '../components/Button';
import BrandBadge from '../components/BrandBadge';
import GlassCard from '../components/GlassCard';
import ServiceCard from '../components/ServiceCard';
import ContactCTA from '../sections/Contact';
import { servicesData } from '../data/siteConfig';

const STACK_GROUPS = [
  {
    layer: 'Interface & 3D Motion',
    tools: ['React 19', 'Vite', 'Tailwind CSS', 'Motion', 'GSAP', 'Three.js / R3F'],
  },
  {
    layer: 'Edge Compute & APIs',
    tools: ['Cloudflare Workers', 'TypeScript', 'Zod Validation', 'REST & Webhooks'],
  },
  {
    layer: 'Data & AI Infrastructure',
    tools: ['Cloudflare D1 (SQLite)', 'Workers AI', 'Gemini API', 'Vector RAG'],
  },
];

export default function Services() {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...new Set(servicesData.map((item) => item.category))],
    []
  );

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? servicesData
        : servicesData.filter((item) => item.category === activeCategory),
    [activeCategory]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white pt-24 sm:pt-28"
    >
      {/* Header */}
      <section className="relative pb-12 overflow-hidden">
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black_25%,transparent_100%)]"
        />
        <div className="relative mx-auto max-w-6xl px-6">
          <BrandBadge className="mb-8 sm:mb-10" />
          <div className="max-w-3xl space-y-5">
            <span className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Layers3 className="h-3.5 w-3.5" />
              Services &amp; Capabilities
            </span>
            <h1 className="font-display text-4xl font-extrabold text-slate-950 sm:text-5xl">
              Software, AI &amp; SaaS engineered for real-world scale.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600">
              We partner with founders and enterprises across six focused engineering disciplines — delivering clean architecture without unnecessary complexity.
            </p>
          </div>

          {/* Interactive Filter Pills */}
          <div className="mt-10 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={[
                    'relative rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
                    active ? 'text-white' : 'glass-surface text-slate-700 hover:text-blue-700',
                  ].join(' ')}
                >
                  {active && (
                    <motion.span
                      layoutId="service-filter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-blue-600 shadow-sm -z-10"
                    />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-10 pb-20 bg-slate-50/55 border-y border-slate-200/70">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((service, idx) => (
              <div key={service.id} id={service.id} className="scroll-mt-28">
                <ServiceCard service={service} index={idx} detailed />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Technology Foundation */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
                Modern Foundation
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-950">
                Our production technology stack
              </h2>
            </div>
            <Button to="/contact" variant="primary" size="md">
              Request Technical Scope
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STACK_GROUPS.map((group) => (
              <GlassCard key={group.layer} className="p-6" tilt={false}>
                <h3 className="font-display text-lg font-bold text-slate-950">
                  {group.layer}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-slate-200/85 bg-white/90 px-3 py-1 font-mono text-xs text-slate-700"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      <ContactCTA />
    </motion.div>
  );
}

