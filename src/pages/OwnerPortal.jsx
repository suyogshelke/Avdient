import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import BrandBadge from '../components/BrandBadge';
import Button from '../components/Button';
import GlassCard from '../components/GlassCard';
import { companyInfo } from '../data/siteConfig';

const STATUS_OPTIONS = [
  { value: 'new', label: 'Received' },
  { value: 'reviewing', label: 'Under Review' },
  { value: 'proposal', label: 'Proposal & Scope' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
];

const STATUS_COLORS = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  reviewing: 'bg-sky-50 text-sky-700 border-sky-200',
  proposal: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  archived: 'bg-slate-100 text-slate-600 border-slate-200',
};

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function OwnerPortal() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordConfigured, setPasswordConfigured] = useState(true);
  const [ownerEmail, setOwnerEmail] = useState(companyInfo.email);

  const [loginEmail, setLoginEmail] = useState(companyInfo.email);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [enquiries, setEnquiries] = useState([]);
  const [emailConfig, setEmailConfig] = useState(null);
  const [loadingList, setLoadingList] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const [editStatus, setEditStatus] = useState('reviewing');
  const [editNote, setEditNote] = useState('');
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [testingEmail, setTestingEmail] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch('/api/owner/enquiries', { credentials: 'include' });
      const data = await res.json();
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to load enquiries.');
      }
      setEnquiries(data.enquiries || []);
      setEmailConfig(data.emailConfig || null);
      if (data.enquiries?.length && !selectedId) {
        setSelectedId(data.enquiries[0].id);
      }
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to fetch enquiries.',
      });
    } finally {
      setLoadingList(false);
    }
  }, [selectedId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/owner/session', { credentials: 'include' });
        const data = await res.json();
        if (!active) return;
        setPasswordConfigured(Boolean(data.passwordConfigured));
        if (data.authenticated) {
          setAuthenticated(true);
          setOwnerEmail(data.ownerEmail || companyInfo.email);
        }
      } catch {
        // Ignore session check failure and render login form
      } finally {
        if (active) setCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadEnquiries();
    }
  }, [authenticated, loadEnquiries]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((item) => item.id === selectedId) || enquiries[0] || null,
    [enquiries, selectedId]
  );

  useEffect(() => {
    if (selectedEnquiry) {
      setEditStatus(selectedEnquiry.status);
      setEditNote('');
      setActionMessage(null);
    }
  }, [selectedEnquiry?.id]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.referenceCode.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.company || '').toLowerCase().includes(q) ||
        item.serviceInterest.toLowerCase().includes(q)
      );
    });
  }, [enquiries, statusFilter, searchQuery]);

  const stats = useMemo(
    () => ({
      total: enquiries.length,
      new: enquiries.filter((e) => e.status === 'new').length,
      active: enquiries.filter((e) =>
        ['reviewing', 'proposal', 'in_progress'].includes(e.status)
      ).length,
      completed: enquiries.filter((e) => e.status === 'completed').length,
    }),
    [enquiries]
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/owner/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Login failed.');
      }
      setAuthenticated(true);
      setOwnerEmail(data.ownerEmail || loginEmail.trim());
      setLoginPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/owner/logout', { method: 'POST', credentials: 'include' });
    setAuthenticated(false);
    setEnquiries([]);
    setSelectedId(null);
  };

  const handleProcessEnquiry = async (e) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setSavingUpdate(true);
    setActionMessage(null);

    try {
      const res = await fetch(`/api/owner/enquiries/${selectedEnquiry.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          note: editNote.trim(),
          notifyCustomer,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to update enquiry.');
      }

      setEditNote('');
      await loadEnquiries();
      setActionMessage({
        type: data.emailError ? 'warn' : 'success',
        text: data.emailDelivered
          ? `Updated ${data.referenceCode} to ${data.statusLabel} and emailed customer.`
          : notifyCustomer
            ? `Updated ${data.referenceCode} to ${data.statusLabel}. Customer email not sent (${data.emailError || data.emailStatus}).`
            : `Updated ${data.referenceCode} to ${data.statusLabel}.`,
      });
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Update failed.',
      });
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSendTestEmail = async () => {
    setTestingEmail(true);
    setActionMessage(null);
    try {
      const res = await fetch('/api/owner/test-email', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      setActionMessage({
        type: data.ok ? 'success' : 'error',
        text: data.ok
          ? `Test email delivered to ${companyInfo.email} via ${data.provider}.`
          : data.error || 'Test email failed.',
      });
    } catch {
      setActionMessage({ type: 'error', text: 'Failed to reach test email endpoint.' });
    } finally {
      setTestingEmail(false);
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
        <BrandBadge className="mb-8" />

        {checkingSession ? (
          <div className="flex justify-center py-16">
            <div className="glass-pill rounded-full px-5 py-2 font-mono text-xs font-semibold text-blue-700">
              Checking owner session...
            </div>
          </div>
        ) : !authenticated ? (
          <div className="mx-auto max-w-md">
            <GlassCard className="p-7 sm:p-9" tilt={false}>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-blue-600">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-950">
                AVDIENT Owner Portal
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Private workspace to review project enquiries, update statuses, and notify clients.
              </p>

              {!passwordConfigured && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                  <strong>Setup required:</strong> Add an encrypted secret named{' '}
                  <code className="font-mono font-semibold">OWNER_PASSWORD</code> in Cloudflare Pages →{' '}
                  <strong>Settings → Variables and Secrets</strong> (Production) and redeploy to activate login.
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="owner-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Owner Email
                  </label>
                  <input
                    id="owner-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="owner-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Password
                  </label>
                  <input
                    id="owner-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter owner password"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                {loginError && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
                  >
                    {loginError}
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loggingIn}
                  className="w-full"
                >
                  {loggingIn ? 'Signing in...' : 'Sign In to Owner Portal'}
                </Button>
              </form>
            </GlassCard>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-blue-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Signed in as {ownerEmail}
                </span>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-950">
                  Enquiries &amp; Project Console
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="glass" size="sm" onClick={handleSendTestEmail} disabled={testingEmail}>
                  <Mail className="h-3.5 w-3.5" />
                  {testingEmail ? 'Sending...' : 'Test Email'}
                </Button>
                <Button variant="glass" size="sm" onClick={loadEnquiries} disabled={loadingList}>
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button variant="dark" size="sm" onClick={handleLogout}>
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </Button>
              </div>
            </div>

            {/* Email Status Banner */}
            {emailConfig && !emailConfig.configured && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-xs sm:text-sm text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong>Email delivery not yet connected:</strong> Enquiries are saved in D1 and trackable via{' '}
                  <span className="font-mono">/track</span>, but automated emails to{' '}
                  <span className="font-mono">{emailConfig.companyEmail}</span> and customers require setting{' '}
                  <code className="font-mono font-semibold">APPS_SCRIPT_WEBHOOK_URL</code> (free Gmail script in{' '}
                  <code className="font-mono">scripts/gmail-mailer.gs</code>) or{' '}
                  <code className="font-mono font-semibold">BREVO_API_KEY</code> in Cloudflare Pages Secrets.
                </div>
              </div>
            )}

            {actionMessage && (
              <div
                className={[
                  'flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm',
                  actionMessage.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : actionMessage.type === 'warn'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : 'border-red-200 bg-red-50 text-red-700',
                ].join(' ')}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{actionMessage.text}</span>
              </div>
            )}

            {/* KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Enquiries', value: stats.total },
                { label: 'New / Pending', value: stats.new },
                { label: 'Active Processing', value: stats.active },
                { label: 'Completed', value: stats.completed },
              ].map((stat) => (
                <GlassCard key={stat.label} className="p-4 sm:p-5" tilt={false}>
                  <div className="font-display text-2xl font-extrabold text-slate-950">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-500">
                    {stat.label}
                  </div>
                </GlassCard>
              ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {[{ value: 'all', label: 'All' }, ...STATUS_OPTIONS].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatusFilter(opt.value)}
                    className={[
                      'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                      statusFilter === opt.value
                        ? 'bg-blue-600 text-white'
                        : 'glass-surface text-slate-700 hover:text-blue-700',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search code, client, email..."
                  className="w-full rounded-full border border-slate-200 bg-white/90 pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-950 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Split Workspace */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left List */}
              <div className="lg:col-span-5 space-y-3">
                {filteredEnquiries.length === 0 ? (
                  <GlassCard className="p-8 text-center text-sm text-slate-500" tilt={false}>
                    No matching enquiries found.
                  </GlassCard>
                ) : (
                  filteredEnquiries.map((item) => {
                    const active = selectedEnquiry?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={[
                          'w-full text-left rounded-2xl border p-4 transition-all cursor-pointer',
                          active
                            ? 'glass-surface border-blue-400 shadow-md'
                            : 'bg-white/80 border-slate-200/80 hover:border-blue-200',
                        ].join(' ')}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-blue-700">
                            {item.referenceCode}
                          </span>
                          <span
                            className={[
                              'rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase',
                              STATUS_COLORS[item.status] || STATUS_COLORS.new,
                            ].join(' ')}
                          >
                            {item.statusLabel}
                          </span>
                        </div>
                        <div className="mt-2 font-display text-base font-bold text-slate-950">
                          {item.fullName}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {item.serviceInterest} · {item.email}
                        </div>
                        <div className="mt-2 font-mono text-[11px] text-slate-400">
                          {formatDate(item.createdAt)}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right Detail & Processor */}
              <div className="lg:col-span-7">
                {selectedEnquiry ? (
                  <GlassCard className="p-6 sm:p-7 space-y-6" tilt={false}>
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-5">
                      <div>
                        <span className="font-mono text-xs font-bold text-blue-700">
                          {selectedEnquiry.referenceCode}
                        </span>
                        <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-950">
                          {selectedEnquiry.fullName}
                        </h2>
                        <a
                          href={`mailto:${selectedEnquiry.email}`}
                          className="text-sm font-medium text-blue-700 hover:underline"
                        >
                          {selectedEnquiry.email}
                        </a>
                        {selectedEnquiry.company && (
                          <span className="text-sm text-slate-500"> · {selectedEnquiry.company}</span>
                        )}
                      </div>
                      <span
                        className={[
                          'rounded-full border px-3 py-1 font-mono text-xs font-semibold uppercase',
                          STATUS_COLORS[selectedEnquiry.status] || STATUS_COLORS.new,
                        ].join(' ')}
                      >
                        {selectedEnquiry.statusLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-slate-200/80 bg-white/85 p-3">
                        <div className="text-slate-400 font-mono uppercase">Service</div>
                        <div className="mt-1 font-semibold text-slate-900">
                          {selectedEnquiry.serviceInterest}
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-white/85 p-3">
                        <div className="text-slate-400 font-mono uppercase">Budget</div>
                        <div className="mt-1 font-semibold text-slate-900">
                          {selectedEnquiry.budgetRange || 'Not specified'}
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200/80 bg-white/85 p-3">
                        <div className="text-slate-400 font-mono uppercase">Timeline</div>
                        <div className="mt-1 font-semibold text-slate-900">
                          {selectedEnquiry.timeline || 'Not specified'}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Project Brief
                      </div>
                      <div className="mt-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                        {selectedEnquiry.projectBrief}
                      </div>
                    </div>

                    {/* Process Enquiry Form */}
                    <form
                      onSubmit={handleProcessEnquiry}
                      className="space-y-4 rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5"
                    >
                      <div className="font-display text-base font-bold text-slate-950">
                        Process Enquiry &amp; Notify Customer
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="process-status"
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                          >
                            Next Status
                          </label>
                          <select
                            id="process-status"
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-950 focus:border-blue-500 focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-end pb-1">
                          <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={notifyCustomer}
                              onChange={(e) => setNotifyCustomer(e.target.checked)}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            Send email update to {selectedEnquiry.email}
                          </label>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="process-note"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                        >
                          Update Message (Visible on Track Enquiry &amp; Email)
                        </label>
                        <textarea
                          id="process-note"
                          rows={3}
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="e.g., Reviewed your architecture scope. Sharing initial timeline and discovery call slots."
                          className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-end">
                        <Button type="submit" variant="primary" size="md" disabled={savingUpdate}>
                          {savingUpdate ? 'Updating...' : 'Update & Notify Client'}
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </form>

                    {/* Timeline Updates */}
                    <div>
                      <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Update History
                      </div>
                      <div className="mt-3 space-y-2.5">
                        {(selectedEnquiry.updates || []).map((upd) => (
                          <div
                            key={upd.id}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-slate-200/70 bg-white/85 px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <span className="font-mono font-semibold text-blue-700">
                                {upd.statusLabel}
                              </span>
                              <span className="mx-2 text-slate-300">·</span>
                              <span className="text-slate-700">{upd.note}</span>
                            </div>
                            <div className="font-mono text-[11px] text-slate-400 shrink-0">
                              {upd.notifiedCustomer ? 'Emailed · ' : ''}
                              {formatDate(upd.createdAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </GlassCard>
                ) : (
                  <GlassCard className="p-10 text-center text-sm text-slate-500" tilt={false}>
                    Select an enquiry from the list to review details and send updates.
                  </GlassCard>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
