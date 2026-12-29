import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlassCard from '../components/GlassCard';
import { engineeringPillars } from '../data/siteConfig';

gsap.registerPlugin(ScrollTrigger);

export default function EngineeringProcess() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.process-line', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      gsap.from('.process-step', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative py-20 sm:py-24 bg-white overflow-hidden">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
            Engineering Blueprint
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-950 sm:text-4xl">
            From zero-to-one clarity to global edge scale
          </h2>
          <p className="mt-3 text-base text-slate-600">
            No bloated agency layers. Direct architectural execution from discovery through AI integration and Cloudflare production rollout.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Desktop GSAP animated progress line */}
          <div
            aria-hidden="true"
            className="process-line hidden lg:block absolute left-8 right-8 top-9 h-px bg-gradient-to-r from-blue-600 via-sky-400 to-slate-200"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {engineeringPillars.map((item) => (
              <div key={item.step} className="process-step">
                <GlassCard className="h-full p-6" tilt={false}>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 font-mono text-xs font-bold text-white shadow-sm">
                      {item.step}
                    </span>
                    <span className="rounded-full border border-blue-200/80 bg-blue-50/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-blue-700">
                      {item.metric}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                </GlassCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

