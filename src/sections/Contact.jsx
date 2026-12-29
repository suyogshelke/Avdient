import { ArrowUpRight, Mail } from 'lucide-react';
import Button from '../components/Button';
import GlassCard from '../components/GlassCard';
import { companyInfo } from '../data/siteConfig';

export default function ContactCTA() {
  return (
    <section className="relative py-20 sm:py-24 bg-white overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-80 bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,rgba(56,189,248,0.14),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-6xl px-6">
        <GlassCard className="p-8 sm:p-12 lg:p-14" tilt={false}>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              <span className="glass-pill inline-block rounded-full px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                Let’s Build Together
              </span>
              <h2 className="font-display text-3xl font-extrabold text-slate-950 sm:text-4xl">
                Ready to turn your next product into resilient software?
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-slate-600">
                Whether you are launching an AI-native SaaS, modernizing enterprise workflows, or scoping custom software, we respond {companyInfo.responseSla.toLowerCase()}.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3">
              <Button to="/contact" variant="primary" size="lg" className="w-full sm:w-auto lg:w-full">
                Start Your Enquiry
                <ArrowUpRight className="h-4 w-4" />
              </Button>
              <a
                href={`mailto:${companyInfo.email}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/90 px-5 py-3 text-sm font-medium text-slate-700 hover:text-blue-700 hover:border-blue-200 transition-colors w-full sm:w-auto lg:w-full"
              >
                <Mail className="h-4 w-4 text-blue-600" />
                {companyInfo.email}
              </a>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}

