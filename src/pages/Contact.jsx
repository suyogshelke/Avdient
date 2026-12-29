import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import Button from '../components/Button';
import BrandBadge from '../components/BrandBadge';
import GlassCard from '../components/GlassCard';
import {
  budgetOptions,
  companyInfo,
  serviceOptions,
  timelineOptions,
} from '../data/siteConfig';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  company: '',
  serviceInterest: serviceOptions[0],
  budgetRange: budgetOptions[1],
  timeline: timelineOptions[1],
  projectBrief: '',
  website: '', // Honeypot field
};

export default function Contact() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const requestedService = searchParams.get('service');
    const requestedRef = searchParams.get('ref');

    setForm((prev) => ({
      ...prev,
      serviceInterest: serviceOptions.includes(requestedService)
        ? requestedService
        : prev.serviceInterest,
      projectBrief:
        requestedRef && !prev.projectBrief
          ? `Interested in building a platform inspired by ${requestedRef}. `
          : prev.projectBrief,
    }));
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(companyInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback not needed beyond ignoring failure
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMsg('Please provide a valid business or personal email address.');
      return;
    }
    if (form.projectBrief.trim().length < 15) {
      setErrorMsg('Please share a brief overview of your project (at least 15 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          company: form.company.trim(),
          serviceInterest: form.serviceInterest,
          budgetRange: form.budgetRange,
          timeline: form.timeline,
          projectBrief: form.projectBrief.trim(),
          sourcePage: 'contact',
          website: form.website,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || 'Unable to submit enquiry. Please try again.');
      }

      setReceipt(payload);
      setForm(INITIAL_FORM);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Network error while sending enquiry. Please email us directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white pt-24 pb-24 sm:pt-28"
    >
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none fixed inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_15%,black_20%,transparent_100%)]"
      />

      <div className="mx-auto max-w-6xl px-6">
        <BrandBadge className="mb-8 sm:mb-10" />
        <div className="max-w-2xl space-y-4">
          <span className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
            <Mail className="h-3.5 w-3.5" />
            Contact AVDIENT
          </span>
          <h1 className="font-display text-4xl font-extrabold text-slate-950 sm:text-5xl">
            Start a project conversation.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-slate-600">
            Tell us what you are building — from AI integrations and SaaS MVPs to custom enterprise software. Enquiries are stored securely via our Cloudflare Workers &amp; D1 backend.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <GlassCard className="p-6 sm:p-8" tilt={false}>
              {receipt ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-6 space-y-5"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-950">
                    Project enquiry received
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                    Thank you for reaching out to AVDIENT. Your brief has been recorded and our engineering leadership will respond {companyInfo.responseSla.toLowerCase()}.
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-500">
                    {receipt.emailStatus === 'sent'
                      ? `Confirmation has been emailed to you and our team at ${companyInfo.email}.`
                      : 'Keep your reference code below to follow live status updates on our Track Enquiry page.'}
                  </p>
                  <div className="rounded-2xl border border-blue-200/80 bg-blue-50/60 p-4">
                    <span className="font-mono text-xs uppercase tracking-wider text-blue-700">
                      Reference Code
                    </span>
                    <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                      {receipt.referenceCode}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="primary"
                      size="md"
                      to={`/track?code=${encodeURIComponent(receipt.referenceCode)}`}
                    >
                      Track This Enquiry
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="glass"
                      size="md"
                      onClick={() => setReceipt(null)}
                    >
                      Submit Another Enquiry
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {/* Honeypot field for bot filtering */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                      >
                        Full Name *
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Alex Morgan"
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                      >
                        Work Email *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="alex@company.com"
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="company"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                      >
                        Company / Venture
                      </label>
                      <input
                        id="company"
                        name="company"
                        type="text"
                        value={form.company}
                        onChange={handleChange}
                        placeholder="Acme Labs"
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="serviceInterest"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                      >
                        Primary Service *
                      </label>
                      <select
                        id="serviceInterest"
                        name="serviceInterest"
                        value={form.serviceInterest}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        {serviceOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="budgetRange"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                      >
                        Estimated Budget
                      </label>
                      <select
                        id="budgetRange"
                        name="budgetRange"
                        value={form.budgetRange}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        {budgetOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="timeline"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                      >
                        Target Timeline
                      </label>
                      <select
                        id="timeline"
                        name="timeline"
                        value={form.timeline}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        {timelineOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="projectBrief"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    >
                      Project Brief &amp; Goals *
                    </label>
                    <textarea
                      id="projectBrief"
                      name="projectBrief"
                      rows={5}
                      required
                      value={form.projectBrief}
                      onChange={handleChange}
                      placeholder="Describe the product vision, core workflows, integrations, or problem you want AVDIENT to solve..."
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                    <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                      <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
                      Persisted directly to Cloudflare D1 via Workers API
                    </div>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={submitting}
                    >
                      {submitting ? 'Sending Enquiry...' : 'Submit Project Enquiry'}
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              )}
            </GlassCard>
          </div>

          {/* Direct Contact Info & Socials */}
          <div className="lg:col-span-5 space-y-6">
            <GlassCard className="p-6 sm:p-7" tilt={false}>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                Direct Channel
              </span>
              <h2 className="mt-2 font-display text-xl font-bold text-slate-950">
                Business Email
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Prefer direct email or sharing an RFP document? Reach us anytime.
              </p>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3">
                <a
                  href={`mailto:${companyInfo.email}`}
                  className="font-mono text-sm font-semibold text-slate-950 hover:text-blue-700 truncate"
                >
                  {companyInfo.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy business email"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 flex items-center gap-2.5 text-xs text-slate-500">
                <MapPin className="h-4 w-4 text-blue-600 shrink-0" />
                {companyInfo.headquarters}
              </div>
            </GlassCard>

            <GlassCard className="p-6 sm:p-7" tilt={false}>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
                Social &amp; Engineering
              </span>
              <h2 className="mt-2 font-display text-xl font-bold text-slate-950">
                Connect with AVDIENT
              </h2>

              <div className="mt-4 space-y-2.5">
                {companyInfo.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-3 text-sm font-medium text-slate-800 hover:border-blue-300 hover:text-blue-700 transition-colors"
                  >
                    <div>
                      <div className="font-semibold">{social.label}</div>
                      <div className="font-mono text-xs text-slate-500">
                        {social.handle}
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-400" />
                  </a>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

