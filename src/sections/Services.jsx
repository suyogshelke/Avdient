import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import ServiceCard from '../components/ServiceCard';
import { servicesData } from '../data/siteConfig';

gsap.registerPlugin(ScrollTrigger);

export default function ServicesSection({ showHeader = true, limit }) {
  const sectionRef = useRef(null);
  const items = limit ? servicesData.slice(0, limit) : servicesData;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.service-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-20 sm:py-24 bg-slate-50/55 border-y border-slate-200/70">
      <div className="mx-auto max-w-6xl px-6">
        {showHeader && (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-12">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
                What We Do
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-950 sm:text-4xl">
                Full-spectrum software, AI &amp; SaaS capabilities
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Designed cleanly from the ground up — combining tactile user experience with resilient cloud-edge architecture.
              </p>
            </div>
            <Button to="/services" variant="glass" size="md">
              All Services
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((service, index) => (
            <div key={service.id} className="service-stagger">
              <ServiceCard service={service} index={index} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

