import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
} from 'lucide-react';
import BrandBadge from '../components/BrandBadge';
import Button from '../components/Button';
import GlassCard from '../components/GlassCard';

const PIPELINE_STEPS = [
  { key: 'new', label: 'Received' },
  { key: 'reviewing', label: 'Under Review' },
  { key: 'proposal', label: 'Proposal & Scope' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

const STATUS_BADGE_STYLES = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  reviewing: 'bg-sky-50 text-sky-700 border-sky-200',
  proposal: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  archived: 'bg-slate-100 text-slate-600 border-slate-200',
};

function formatDateTime(iso) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function TrackEnquiry() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = (searchParams.get('code') || '').trim().toUpperCase();

  const [codeInput, setCodeInput] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  const lookupCode = async (rawCode) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setErrorMsg('Please enter your enquiry reference code (example: AVD-97CCJR).');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(
        `/api/enquiries/track?code=${encodeURIComponent(clean)}`
      );
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setResult(null);
        setErrorMsg(data.error || 'Unable to find an enquiry with that code.');
        return;
      }
      setResult(data.enquiry);
    } catch {
      setResult(null);
      setErrorMsg('Network error while checking status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      lookupCode(initialCode);
    }
  }, [initialCode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const normalized = codeInput.trim().toUpperCase();
    setCodeInput(normalized);
    if (normalized) {
      setSearchParams({ code: normalized });
    }
    lookupCode(normalized);
  };

  const activeStepIndex = result
    ? PIPELINE_STEPS.findIndex((step) => step.key === result.status)
    : -1;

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

      <div className="mx-auto max-w-4xl px-6">
        <BrandBadge className="mb-8 sm:mb-10" />

        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
            <Search className="h-3.5 w-3.5" />
            Track Enquiry
          </span>
          <h1 className="font-display text-3xl font-extrabold text-slate-950 sm:text-5xl">
            Live project enquiry status.
          </h1>
          <p className="text-base text-slate-600">
            Enter the unique reference code generated when you submitted your brief (for example{' '}
            <span className="font-mono font-semibold text-slate-900">AVD-97CCJR</span>) to view live progress.
          </p>
        </div>

        {/* Lookup Bar */}
        <GlassCard className="mt-10 p-5 sm:p-7" tilt={false}>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Enter Reference Code (e.g. AVD-97CCJR)"
                aria-label="Enquiry reference code"
                className="w-full rounded-full border border-slate-200 bg-white/95 pl-11 pr-4 py-3.5 font-mono text-sm font-semibold uppercase tracking-wider text-slate-950 placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" disabled={loading}>
              {loading ? 'Checking...' : 'Track Enquiry'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </GlassCard>

        {/* Result Panel */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-6"
          >
            <GlassCard className="p-6 sm:p-8" tilt={false}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/80 pb-6">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Reference Code
                  </span>
                  <h2 className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold text-slate-950">
                    {result.referenceCode}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-blue-700">
                    {result.serviceInterest}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <span
                    className={[
                      'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider',
                      STATUS_BADGE_STYLES[result.status] || STATUS_BADGE_STYLES.new,
                    ].join(' ')}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {result.statusLabel}
                  </span>
                  <span className="text-xs text-slate-500">
                    Updated {formatDateTime(result.updatedAt)}
                  </span>
                </div>
              </div>

              {/* 5-Stage Progress Stepper */}
              {result.status !== 'archived' && (
                <div className="mt-7">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {PIPELINE_STEPS.map((step, idx) => {
                      const reached = activeStepIndex >= idx;
                      const current = activeStepIndex === idx;
                      return (
                        <div
                          key={step.key}
                          className={[
                            'rounded-2xl border p-3.5 transition-colors',
                            current
                              ? 'border-blue-400 bg-blue-50/80 shadow-xs'
                              : reached
                                ? 'border-emerald-200 bg-emerald-50/60'
                                : 'border-slate-200/80 bg-white/60 opacity-65',
                          ].join(' ')}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-semibold text-slate-500">
                              0{idx + 1}
                            </span>
                            {reached ? (
                              <CheckCircle2
                                className={`h-4 w-4 ${
                                  current ? 'text-blue-600' : 'text-emerald-600'
                                }`}
                              />
                            ) : (
                              <Clock className="h-4 w-4 text-slate-300" />
                            )}
                          </div>
                          <div className="mt-2 text-xs font-semibold text-slate-900">
                            {step.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Latest Status Note */}
              {result.statusNote && (
                <div className="mt-6 rounded-2xl border border-blue-200/80 bg-blue-50/55 p-4 sm:p-5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                    Latest Update From AVDIENT
                  </span>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {result.statusNote}
                  </p>
                </div>
              )}

              {/* Chronological Activity Log */}
              <div className="mt-8">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Progress History
                </h3>
                <div className="mt-4 space-y-3">
                  {result.timeline.map((item, index) => (
                    <div
                      key={`${item.createdAt}-${index}`}
                      className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 rounded-2xl border border-slate-200/75 bg-white/85 px-4 py-3.5"
                    >
                      <div className="space-y-1">
                        <span
                          className={[
                            'inline-block rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold',
                            STATUS_BADGE_STYLES[item.status] || STATUS_BADGE_STYLES.new,
                          ].join(' ')}
                        >
                          {item.statusLabel}
                        </span>
                        <p className="text-sm text-slate-700">{item.note}</p>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
