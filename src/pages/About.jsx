import { motion } from 'motion/react';
import { ArrowUpRight, Compass, Eye, ShieldCheck, Target } from 'lucide-react';
import BrandBadge from '../components/BrandBadge';
import GlassCard from '../components/GlassCard';
import ContactCTA from '../sections/Contact';
import { aboutData, companyInfo } from '../data/siteConfig';

export default function About() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white pt-24 sm:pt-28"
    >
      {/* Intro */}
      <section className="relative pb-14 overflow-hidden">
        <div
          aria-hidden="true"
          className="bg-architectural-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black_25%,transparent_100%)]"
        />
        <div className="relative mx-auto max-w-6xl px-6">
          <BrandBadge className="mb-8 sm:mb-10" />
          <div className="max-w-3xl space-y-5">
            <span className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Compass className="h-3.5 w-3.5" />
              About {companyInfo.name}
            </span>
            <h1 className="font-display text-4xl font-extrabold text-slate-950 sm:text-5xl">
              Built as an international engineering studio &amp; SaaS incubator.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600">
              AVDIENT combines bespoke client engineering with proprietary software product development — anchored by our founding philosophy:{' '}
              <span className="font-semibold text-blue-700">{companyInfo.tagline}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 bg-slate-50/55 border-y border-slate-200/70">
        <div className="mx-auto max-w-6xl px-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <GlassCard className="p-7 sm:p-9">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-600">
              <Eye className="h-5 w-5" />
            </div>
            <span className="mt-5 block font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
              Company Vision
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-950">
              Enduring digital infrastructure
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              {aboutData.vision}
            </p>
          </GlassCard>

          <GlassCard className="p-7 sm:p-9">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-sky-600">
              <Target className="h-5 w-5" />
            </div>
            <span className="mt-5 block font-mono text-xs font-semibold uppercase tracking-wider text-sky-700">
              Company Mission
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-950">
              Clarity, intelligence &amp; speed
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              {aboutData.mission}
            </p>
          </GlassCard>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-6xl px-6">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
            Operating Principles
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-950">
            How we think about software
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {aboutData.values.map((val) => (
              <GlassCard key={val.title} className="p-6" tilt={false}>
                <ShieldCheck className="h-6 w-6 text-blue-600" />
                <h3 className="mt-4 font-display text-lg font-bold text-slate-950">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {val.description}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Founders & Leadership */}
      <section className="py-16 bg-slate-50/55 border-t border-slate-200/70">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
              Founders &amp; Leadership
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-950">
              Architects behind AVDIENT
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Direct senior leadership on every architecture review, product sprint, and client engagement.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {aboutData.founders.map((person) => (
              <GlassCard key={person.name} className="p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-950 to-blue-700 font-display text-lg font-extrabold text-white shadow-md">
                      {person.initials}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-950">
                        {person.name}
                      </h3>
                      <p className="text-sm font-medium text-blue-700">
                        {person.role}
                      </p>
                    </div>
                  </div>

                  {person.github && (
                    <a
                      href={person.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${person.name} GitHub`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-slate-600">
                  {person.bio}
                </p>

                <div className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-slate-200/70">
                  {person.focus.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-slate-200/80 bg-white/85 px-3 py-1 font-mono text-xs text-slate-700"
                    >
                      {tag}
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

