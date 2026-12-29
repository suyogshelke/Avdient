import { Suspense, lazy, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import Button from '../components/Button';
import BrandBadge from '../components/BrandBadge';
import { companyInfo, heroMetrics } from '../data/siteConfig';

const Hero3DScene = lazy(() => import('../components/Hero3DScene'));

function SceneLoader() {
  return (
    <div className="relative flex h-[380px] sm:h-[440px] lg:h-[520px] w-full items-center justify-center">
      <div className="glass-surface animate-float-slow flex h-64 w-64 items-center justify-center rounded-[2.5rem] rotate-12 border border-blue-200/70">
        <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-blue-600/20 to-sky-400/30 border border-white -rotate-12" />
      </div>
    </div>
  );
}

export default function Hero() {
  const heroRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-white pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      {/* Subtle architectural blueprint background */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,black_30%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[460px] w-[460px] rounded-full bg-sky-200/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="hero-reveal mb-8 sm:mb-10">
          <BrandBadge />
        </div>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Typography Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-reveal inline-flex items-center gap-2 rounded-full glass-pill px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                {companyInfo.tagline}
              </span>
            </div>

            <h1 className="hero-reveal font-display text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.65rem] lg:leading-[1.06]">
              Engineering software,{' '}
              <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-blue-700 bg-clip-text text-transparent">
                AI systems
              </span>{' '}
              &amp; SaaS products at global scale.
            </h1>

            <p className="hero-reveal max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {companyInfo.subtitle}
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-3.5 pt-1">
              <Button to="/contact" variant="primary" size="lg">
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </Button>
              <Button to="/work" variant="glass" size="lg">
                Explore Our Work
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Clean minimalist telemetry bar */}
            <div className="hero-reveal grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              {heroMetrics.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-200/80 bg-white/85 px-3.5 py-3 shadow-2xs"
                >
                  <div className="font-display text-base sm:text-lg font-extrabold text-slate-950">
                    {item.value}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 3D Glass Motion Visual */}
          <div className="hero-reveal lg:col-span-6">
            <Suspense fallback={<SceneLoader />}>
              <Hero3DScene />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

