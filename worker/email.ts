import { INQUIRY_STATUS_LABELS, type InquiryStatus, type WorkerEnv } from './types';

export type EmailProviderName = 'apps_script' | 'brevo' | 'resend' | 'none';

export interface EmailConfigSummary {
  configured: boolean;
  provider: EmailProviderName;
  companyEmail: string;
}

export interface EmailSendResult {
  delivered: boolean;
  provider: EmailProviderName;
  status: 'sent' | 'unconfigured' | 'failed';
  error?: string;
}

interface OutboundEmail {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  kind: 'company_alert' | 'customer_confirmation' | 'customer_status_update' | 'owner_test';
}

export function getEmailConfigSummary(env: WorkerEnv): EmailConfigSummary {
  const companyEmail = (env.COMPANY_EMAIL || 'avdientbusiness@gmail.com').trim();
  if (env.APPS_SCRIPT_WEBHOOK_URL?.trim()) {
    return { configured: true, provider: 'apps_script', companyEmail };
  }
  if (env.BREVO_API_KEY?.trim()) {
    return { configured: true, provider: 'brevo', companyEmail };
  }
  if (env.RESEND_API_KEY?.trim()) {
    return { configured: true, provider: 'resend', companyEmail };
  }
  return { configured: false, provider: 'none', companyEmail };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSiteUrl(env: WorkerEnv): string {
  return (env.SITE_URL || 'https://avdient.pages.dev').replace(/\/+$/, '');
}

async function dispatchEmail(email: OutboundEmail, env: WorkerEnv): Promise<EmailSendResult> {
  const config = getEmailConfigSummary(env);
  if (!config.configured) {
    return {
      delivered: false,
      provider: 'none',
      status: 'unconfigured',
      error: 'No email provider secret configured (APPS_SCRIPT_WEBHOOK_URL or BREVO_API_KEY).',
    };
  }

  const fromEmail = (env.EMAIL_FROM || config.companyEmail).trim();
  const signal = AbortSignal.timeout(6500);

  try {
    if (config.provider === 'apps_script' && env.APPS_SCRIPT_WEBHOOK_URL) {
      const response = await fetch(env.APPS_SCRIPT_WEBHOOK_URL.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          secret: env.APPS_SCRIPT_SECRET || '',
          to: email.to,
          replyTo: email.replyTo || config.companyEmail,
          subject: email.subject,
          text: email.text,
          html: email.html,
          kind: email.kind,
        }),
      });
      const text = await response.text();
      if (!response.ok) {
        return {
          delivered: false,
          provider: 'apps_script',
          status: 'failed',
          error: `Apps Script HTTP ${response.status}: ${text.slice(0, 180)}`,
        };
      }
      // Google Apps Script JSON helper may return { ok: false, error: "..." } with HTTP 200
      try {
        const parsed = JSON.parse(text) as { ok?: boolean; error?: string };
        if (parsed.ok === false) {
          return {
            delivered: false,
            provider: 'apps_script',
            status: 'failed',
            error: parsed.error || 'Apps Script rejected request.',
          };
        }
      } catch {
        // Non-JSON 2xx response still counts as accepted
      }
      return { delivered: true, provider: 'apps_script', status: 'sent' };
    }

    if (config.provider === 'brevo' && env.BREVO_API_KEY) {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': env.BREVO_API_KEY.trim(),
        },
        signal,
        body: JSON.stringify({
          sender: { name: 'AVDIENT', email: fromEmail },
          to: [{ email: email.to }],
          replyTo: { email: email.replyTo || config.companyEmail },
          subject: email.subject,
          htmlContent: email.html,
          textContent: email.text,
        }),
      });
      if (!response.ok) {
        const errText = await response.text();
        return {
          delivered: false,
          provider: 'brevo',
          status: 'failed',
          error: `Brevo HTTP ${response.status}: ${errText.slice(0, 180)}`,
        };
      }
      return { delivered: true, provider: 'brevo', status: 'sent' };
    }

    if (config.provider === 'resend' && env.RESEND_API_KEY) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.RESEND_API_KEY.trim()}`,
        },
        signal,
        body: JSON.stringify({
          from: `AVDIENT <${env.EMAIL_FROM || 'onboarding@resend.dev'}>`,
          to: [email.to],
          reply_to: email.replyTo || config.companyEmail,
          subject: email.subject,
          html: email.html,
          text: email.text,
        }),
      });
      if (!response.ok) {
        const errText = await response.text();
        return {
          delivered: false,
          provider: 'resend',
          status: 'failed',
          error: `Resend HTTP ${response.status}: ${errText.slice(0, 180)}`,
        };
      }
      return { delivered: true, provider: 'resend', status: 'sent' };
    }
  } catch (err) {
    return {
      delivered: false,
      provider: config.provider,
      status: 'failed',
      error: err instanceof Error ? err.message : String(err),
    };
  }

  return {
    delivered: false,
    provider: 'none',
    status: 'unconfigured',
  };
}

export async function sendNewEnquiryEmails(
  params: {
    referenceCode: string;
    fullName: string;
    email: string;
    company?: string;
    serviceInterest: string;
    budgetRange?: string;
    timeline?: string;
    projectBrief: string;
  },
  env: WorkerEnv
): Promise<{ companyResult: EmailSendResult; customerResult: EmailSendResult }> {
  const companyEmail = (env.COMPANY_EMAIL || 'avdientbusiness@gmail.com').trim();
  const siteUrl = getSiteUrl(env);
  const trackUrl = `${siteUrl}/track?code=${encodeURIComponent(params.referenceCode)}`;
  const ownerUrl = `${siteUrl}/owner`;

  const companyMail: OutboundEmail = {
    kind: 'company_alert',
    to: companyEmail,
    replyTo: params.email,
    subject: `[AVDIENT Enquiry] ${params.referenceCode} — ${params.serviceInterest} (${params.fullName})`,
    text: [
      `New AVDIENT Project Enquiry: ${params.referenceCode}`,
      '',
      `Name: ${params.fullName}`,
      `Email: ${params.email}`,
      `Company: ${params.company || 'N/A'}`,
      `Service: ${params.serviceInterest}`,
      `Budget: ${params.budgetRange || 'N/A'}`,
      `Timeline: ${params.timeline || 'N/A'}`,
      '',
      'Project Brief:',
      params.projectBrief,
      '',
      `Process in Owner Portal: ${ownerUrl}`,
      `Public Track Link: ${trackUrl}`,
    ].join('\n'),
    html: `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;border-radius:16px;">
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <p style="font-family:monospace;font-size:12px;color:#2563eb;margin:0 0 8px;">NEW ENQUIRY · ${escapeHtml(params.referenceCode)}</p>
          <h2 style="margin:0 0 16px;color:#090d16;">${escapeHtml(params.serviceInterest)}</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;color:#334155;">
            <tr><td style="padding:6px 0;font-weight:600;">Client</td><td>${escapeHtml(params.fullName)} (${escapeHtml(params.email)})</td></tr>
            <tr><td style="padding:6px 0;font-weight:600;">Company</td><td>${escapeHtml(params.company || 'N/A')}</td></tr>
            <tr><td style="padding:6px 0;font-weight:600;">Budget</td><td>${escapeHtml(params.budgetRange || 'N/A')}</td></tr>
            <tr><td style="padding:6px 0;font-weight:600;">Timeline</td><td>${escapeHtml(params.timeline || 'N/A')}</td></tr>
          </table>
          <div style="margin-top:16px;padding:14px;background:#f8fafc;border-radius:12px;font-size:14px;color:#0f172a;white-space:pre-wrap;">${escapeHtml(params.projectBrief)}</div>
          <div style="margin-top:20px;">
            <a href="${ownerUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;">Open Owner Portal</a>
          </div>
        </div>
      </div>
    `,
  };

  const customerMail: OutboundEmail = {
    kind: 'customer_confirmation',
    to: params.email,
    replyTo: companyEmail,
    subject: `AVDIENT received your enquiry (${params.referenceCode})`,
    text: [
      `Hi ${params.fullName},`,
      '',
      `Thank you for contacting AVDIENT regarding ${params.serviceInterest}.`,
      `Your enquiry reference code is: ${params.referenceCode}`,
      '',
      `You can track live status updates anytime at: ${trackUrl}`,
      '',
      'Our engineering team responds within 24 business hours.',
      `Direct email: ${companyEmail}`,
    ].join('\n'),
    html: `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;border-radius:16px;">
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <p style="font-family:monospace;font-size:12px;color:#2563eb;margin:0 0 8px;">AVDIENT · BUILDING BEYOND POSSIBILITIES</p>
          <h2 style="margin:0 0 12px;color:#090d16;">Your project enquiry is received</h2>
          <p style="font-size:14px;line-height:1.6;color:#475569;">Hi ${escapeHtml(params.fullName)}, thank you for reaching out regarding <strong>${escapeHtml(params.serviceInterest)}</strong>. Our team will respond within 24 business hours.</p>
          <div style="margin:18px 0;padding:14px 18px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;">
            <div style="font-family:monospace;font-size:11px;color:#1d4ed8;">REFERENCE CODE</div>
            <div style="font-family:monospace;font-size:20px;font-weight:700;color:#090d16;margin-top:4px;">${escapeHtml(params.referenceCode)}</div>
          </div>
          <a href="${trackUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:13px;font-weight:600;">Track Enquiry Status</a>
          <p style="margin-top:18px;font-size:12px;color:#64748b;">Questions? Reply to this email or write to ${escapeHtml(companyEmail)}.</p>
        </div>
      </div>
    `,
  };

  const [companyResult, customerResult] = await Promise.all([
    dispatchEmail(companyMail, env),
    dispatchEmail(customerMail, env),
  ]);

  return { companyResult, customerResult };
}

export async function sendCustomerStatusUpdateEmail(
  params: {
    referenceCode: string;
    fullName: string;
    email: string;
    serviceInterest: string;
    status: InquiryStatus;
    note: string;
  },
  env: WorkerEnv
): Promise<EmailSendResult> {
  const companyEmail = (env.COMPANY_EMAIL || 'avdientbusiness@gmail.com').trim();
  const siteUrl = getSiteUrl(env);
  const trackUrl = `${siteUrl}/track?code=${encodeURIComponent(params.referenceCode)}`;
  const statusLabel = INQUIRY_STATUS_LABELS[params.status] || params.status;

  return dispatchEmail(
    {
      kind: 'customer_status_update',
      to: params.email,
      replyTo: companyEmail,
      subject: `AVDIENT Update (${params.referenceCode}): ${statusLabel}`,
      text: [
        `Hi ${params.fullName},`,
        '',
        `There is an update on your AVDIENT enquiry (${params.referenceCode} · ${params.serviceInterest}).`,
        `Current Status: ${statusLabel}`,
        '',
        params.note ? `Update Note:\n${params.note}\n` : '',
        `Track full progress anytime: ${trackUrl}`,
        '',
        `— AVDIENT Team (${companyEmail})`,
      ]
        .filter(Boolean)
        .join('\n'),
      html: `
        <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f8fafc;border-radius:16px;">
          <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
            <p style="font-family:monospace;font-size:12px;color:#2563eb;margin:0 0 8px;">ENQUIRY UPDATE · ${escapeHtml(params.referenceCode)}</p>
            <h2 style="margin:0 0 10px;color:#090d16;">Status: ${escapeHtml(statusLabel)}</h2>
            <p style="font-size:14px;line-height:1.6;color:#475569;">Hi ${escapeHtml(params.fullName)}, our engineering team updated your <strong>${escapeHtml(params.serviceInterest)}</strong> enquiry.</p>
            ${
              params.note
                ? `<div style="margin:16px 0;padding:14px;background:#f8fafc;border-left:3px solid #2563eb;border-radius:8px;font-size:14px;color:#0f172a;white-space:pre-wrap;">${escapeHtml(params.note)}</div>`
                : ''
            }
            <div style="margin-top:20px;">
              <a href="${trackUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:13px;font-weight:600;">View Live Tracker</a>
            </div>
            <p style="margin-top:18px;font-size:12px;color:#64748b;">Reply directly or contact ${escapeHtml(companyEmail)}.</p>
          </div>
        </div>
      `,
    },
    env
  );
}

export async function sendOwnerTestEmail(env: WorkerEnv): Promise<EmailSendResult> {
  const companyEmail = (env.COMPANY_EMAIL || 'avdientbusiness@gmail.com').trim();
  const siteUrl = getSiteUrl(env);
  return dispatchEmail(
    {
      kind: 'owner_test',
      to: companyEmail,
      replyTo: companyEmail,
      subject: '[AVDIENT] Email Notifications Verified',
      text: `AVDIENT email delivery from ${siteUrl} to ${companyEmail} is working properly.`,
      html: `<div style="font-family:Inter,sans-serif;padding:20px;"><h3>AVDIENT Email Delivery Active</h3><p>Your enquiry notifications and customer status updates from <strong>${escapeHtml(siteUrl)}</strong> to <strong>${escapeHtml(companyEmail)}</strong> are configured and working.</p></div>`,
    },
    env
  );
}
