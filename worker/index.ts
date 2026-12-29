import { z } from 'zod';
import {
  authenticateOwnerRequest,
  buildLogoutCookieHeader,
  buildSessionCookieHeader,
  createSessionToken,
  getOwnerEmail,
  verifySecretMatch,
} from './auth';
import {
  type EmailSendResult,
  getEmailConfigSummary,
  sendCustomerStatusUpdateEmail,
  sendNewEnquiryEmails,
  sendOwnerTestEmail,
} from './email';
import { INQUIRY_STATUS_LABELS, type InquiryStatus, type WorkerEnv } from './types';

const MAX_BODY_BYTES = 32 * 1024;

const ContactPayloadSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120, 'Full name is too long.'),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address.')
    .max(180, 'Email address is too long.'),
  company: z.string().trim().max(140, 'Company name is too long.').optional().default(''),
  serviceInterest: z
    .string()
    .trim()
    .min(2, 'Please select a service interest.')
    .max(120, 'Service name is too long.'),
  budgetRange: z.string().trim().max(100, 'Budget selection is too long.').optional().default(''),
  timeline: z.string().trim().max(100, 'Timeline selection is too long.').optional().default(''),
  projectBrief: z
    .string()
    .trim()
    .min(15, 'Project brief must be at least 15 characters.')
    .max(4000, 'Project brief must be under 4000 characters.'),
  sourcePage: z.string().trim().max(60).optional().default('contact'),
  website: z.string().max(200).optional().default(''),
});

const OwnerLoginSchema = z.object({
  email: z.string().trim().email('Valid owner email is required.'),
  password: z.string().min(1, 'Password is required.').max(200),
});

const OwnerUpdateEnquirySchema = z.object({
  status: z.enum(['new', 'reviewing', 'proposal', 'in_progress', 'completed', 'archived']),
  note: z.string().trim().max(2000, 'Update note must be under 2000 characters.').optional().default(''),
  notifyCustomer: z.boolean().optional().default(true),
});

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return Response.json(data, {
    status,
    headers: { ...SECURITY_HEADERS, ...extraHeaders },
  });
}

async function parseJsonBody(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; response: Response }> {
  const contentLength = request.headers.get('content-length');
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Payload exceeds maximum allowed size.' }, 413),
    };
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Unable to read request body.' }, 400),
    };
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Payload exceeds maximum allowed size.' }, 413),
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400),
    };
  }
}

function generateReferenceCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (const byte of bytes) {
    suffix += alphabet[byte % alphabet.length];
  }
  return `AVD-${suffix}`;
}

async function handleHealthCheck(env: WorkerEnv): Promise<Response> {
  await env.DB.prepare('SELECT 1 AS ok').first();
  const emailConfig = getEmailConfigSummary(env);
  return jsonResponse({
    ok: true,
    service: 'avdient-api',
    database: 'connected',
    emailConfigured: emailConfig.configured,
    timestamp: new Date().toISOString(),
  });
}

async function handleContactSubmission(request: Request, env: WorkerEnv): Promise<Response> {
  const bodyResult = await parseJsonBody(request);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = ContactPayloadSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return jsonResponse(
      {
        ok: false,
        error: firstIssue?.message || 'Validation failed.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
      400
    );
  }

  const data = parsed.data;

  // Silently filter automated honeypot spam without storing junk rows
  if (data.website.trim().length > 0) {
    console.log(JSON.stringify({ message: 'contact honeypot triggered', sourcePage: data.sourcePage }));
    return jsonResponse(
      {
        ok: true,
        referenceCode: 'AVD-RECEIVED',
        createdAt: new Date().toISOString(),
      },
      201
    );
  }

  const id = crypto.randomUUID();
  const referenceCode = generateReferenceCode();
  const createdAt = new Date().toISOString();
  const normalizedEmail = data.email.toLowerCase();

  await env.DB.prepare(
    `INSERT INTO contact_inquiries (
      id,
      reference_code,
      full_name,
      email,
      company,
      service_interest,
      budget_range,
      timeline,
      project_brief,
      source_page,
      status,
      created_at,
      updated_at,
      status_note,
      email_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?, 'pending')`
  )
    .bind(
      id,
      referenceCode,
      data.fullName,
      normalizedEmail,
      data.company || null,
      data.serviceInterest,
      data.budgetRange || null,
      data.timeline || null,
      data.projectBrief,
      data.sourcePage || 'contact',
      createdAt,
      createdAt,
      'Project enquiry received and queued for review.'
    )
    .run();

  const { companyResult, customerResult } = await sendNewEnquiryEmails(
    {
      referenceCode,
      fullName: data.fullName,
      email: normalizedEmail,
      company: data.company,
      serviceInterest: data.serviceInterest,
      budgetRange: data.budgetRange,
      timeline: data.timeline,
      projectBrief: data.projectBrief,
    },
    env
  );

  const combinedEmailStatus =
    companyResult.status === 'sent' && customerResult.status === 'sent'
      ? 'sent'
      : companyResult.status === 'unconfigured'
        ? 'unconfigured'
        : companyResult.status === 'sent' || customerResult.status === 'sent'
          ? 'partial'
          : 'failed';

  const emailedAt =
    companyResult.delivered || customerResult.delivered ? new Date().toISOString() : null;

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO inquiry_updates (
        id, inquiry_id, reference_code, status, note, notified_customer, created_at
      ) VALUES (?, ?, ?, 'new', ?, ?, ?)`
    ).bind(
      crypto.randomUUID(),
      id,
      referenceCode,
      'Project enquiry received and logged with AVDIENT.',
      customerResult.delivered ? 1 : 0,
      createdAt
    ),
    env.DB.prepare(
      `UPDATE contact_inquiries
       SET email_status = ?, last_emailed_at = ?
       WHERE id = ?`
    ).bind(combinedEmailStatus, emailedAt, id),
  ]);

  console.log(
    JSON.stringify({
      message: 'contact enquiry stored',
      referenceCode,
      serviceInterest: data.serviceInterest,
      emailStatus: combinedEmailStatus,
      companyMailError: companyResult.error || null,
      customerMailError: customerResult.error || null,
    })
  );

  return jsonResponse(
    {
      ok: true,
      id,
      referenceCode,
      createdAt,
      emailStatus: combinedEmailStatus,
    },
    201
  );
}

async function handleTrackEnquiry(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const rawCode = (url.searchParams.get('code') || '').trim().toUpperCase();

  if (!/^AVD-[A-Z0-9]{4,12}$/.test(rawCode)) {
    return jsonResponse(
      {
        ok: false,
        error: 'Enter a valid reference code (example: AVD-97CCJR).',
      },
      400
    );
  }

  const enquiry = await env.DB.prepare(
    `SELECT reference_code, service_interest, status, status_note, created_at, updated_at
     FROM contact_inquiries
     WHERE UPPER(reference_code) = ?
     LIMIT 1`
  )
    .bind(rawCode)
    .first<{
      reference_code: string;
      service_interest: string;
      status: InquiryStatus;
      status_note: string | null;
      created_at: string;
      updated_at: string | null;
    }>();

  if (!enquiry) {
    return jsonResponse(
      {
        ok: false,
        error: `No enquiry found for reference code ${rawCode}.`,
      },
      404
    );
  }

  const updatesResult = await env.DB.prepare(
    `SELECT status, note, created_at
     FROM inquiry_updates
     WHERE UPPER(reference_code) = ?
     ORDER BY created_at ASC`
  )
    .bind(rawCode)
    .all<{
      status: InquiryStatus;
      note: string;
      created_at: string;
    }>();

  const timeline =
    updatesResult.results && updatesResult.results.length > 0
      ? updatesResult.results.map((item) => ({
          status: item.status,
          statusLabel: INQUIRY_STATUS_LABELS[item.status] || item.status,
          note: item.note,
          createdAt: item.created_at,
        }))
      : [
          {
            status: enquiry.status,
            statusLabel: INQUIRY_STATUS_LABELS[enquiry.status] || enquiry.status,
            note: enquiry.status_note || 'Project enquiry received and queued for review.',
            createdAt: enquiry.created_at,
          },
        ];

  return jsonResponse({
    ok: true,
    enquiry: {
      referenceCode: enquiry.reference_code,
      serviceInterest: enquiry.service_interest,
      status: enquiry.status,
      statusLabel: INQUIRY_STATUS_LABELS[enquiry.status] || enquiry.status,
      statusNote: enquiry.status_note,
      createdAt: enquiry.created_at,
      updatedAt: enquiry.updated_at || enquiry.created_at,
      timeline,
    },
  });
}

async function handleOwnerLogin(request: Request, env: WorkerEnv): Promise<Response> {
  if (!env.OWNER_PASSWORD) {
    return jsonResponse(
      {
        ok: false,
        error: 'Owner password secret (OWNER_PASSWORD) is not configured yet in Cloudflare.',
      },
      503
    );
  }

  const bodyResult = await parseJsonBody(request);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = OwnerLoginSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return jsonResponse({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid credentials.' }, 400);
  }

  const expectedEmail = getOwnerEmail(env);
  const [emailOk, passwordOk] = await Promise.all([
    verifySecretMatch(parsed.data.email.toLowerCase(), expectedEmail),
    verifySecretMatch(parsed.data.password, env.OWNER_PASSWORD),
  ]);

  if (!emailOk || !passwordOk) {
    return jsonResponse({ ok: false, error: 'Invalid owner email or password.' }, 401);
  }

  const token = await createSessionToken(expectedEmail, env);
  if (!token) {
    return jsonResponse({ ok: false, error: 'Unable to sign session token.' }, 500);
  }

  return jsonResponse(
    { ok: true, ownerEmail: expectedEmail },
    200,
    { 'Set-Cookie': buildSessionCookieHeader(token, request) }
  );
}

async function handleOwnerSession(request: Request, env: WorkerEnv): Promise<Response> {
  const session = await authenticateOwnerRequest(request, env);
  if (!session) {
    return jsonResponse({
      ok: true,
      authenticated: false,
      passwordConfigured: Boolean(env.OWNER_PASSWORD),
    });
  }
  return jsonResponse({
    ok: true,
    authenticated: true,
    ownerEmail: session.email,
    passwordConfigured: Boolean(env.OWNER_PASSWORD),
  });
}

async function handleOwnerListEnquiries(request: Request, env: WorkerEnv): Promise<Response> {
  const session = await authenticateOwnerRequest(request, env);
  if (!session) {
    return jsonResponse({ ok: false, error: 'Authentication required.' }, 401);
  }

  const [inquiriesRes, updatesRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, reference_code, full_name, email, company, service_interest, budget_range,
              timeline, project_brief, source_page, status, status_note, email_status,
              last_emailed_at, created_at, updated_at
       FROM contact_inquiries
       ORDER BY created_at DESC
       LIMIT 200`
    ).all<{
      id: string;
      reference_code: string;
      full_name: string;
      email: string;
      company: string | null;
      service_interest: string;
      budget_range: string | null;
      timeline: string | null;
      project_brief: string;
      source_page: string;
      status: InquiryStatus;
      status_note: string | null;
      email_status: string | null;
      last_emailed_at: string | null;
      created_at: string;
      updated_at: string | null;
    }>(),
    env.DB.prepare(
      `SELECT id, inquiry_id, reference_code, status, note, notified_customer, created_at
       FROM inquiry_updates
       ORDER BY created_at DESC
       LIMIT 500`
    ).all<{
      id: string;
      inquiry_id: string;
      reference_code: string;
      status: InquiryStatus;
      note: string;
      notified_customer: number;
      created_at: string;
    }>(),
  ]);

  const updatesByInquiry = new Map<
    string,
    Array<{
      id: string;
      status: InquiryStatus;
      statusLabel: string;
      note: string;
      notifiedCustomer: boolean;
      createdAt: string;
    }>
  >();

  for (const row of updatesRes.results || []) {
    const bucket = updatesByInquiry.get(row.inquiry_id) || [];
    bucket.push({
      id: row.id,
      status: row.status,
      statusLabel: INQUIRY_STATUS_LABELS[row.status] || row.status,
      note: row.note,
      notifiedCustomer: Boolean(row.notified_customer),
      createdAt: row.created_at,
    });
    updatesByInquiry.set(row.inquiry_id, bucket);
  }

  const enquiries = (inquiriesRes.results || []).map((row) => ({
    id: row.id,
    referenceCode: row.reference_code,
    fullName: row.full_name,
    email: row.email,
    company: row.company,
    serviceInterest: row.service_interest,
    budgetRange: row.budget_range,
    timeline: row.timeline,
    projectBrief: row.project_brief,
    sourcePage: row.source_page,
    status: row.status,
    statusLabel: INQUIRY_STATUS_LABELS[row.status] || row.status,
    statusNote: row.status_note,
    emailStatus: row.email_status || 'pending',
    lastEmailedAt: row.last_emailed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
    updates: updatesByInquiry.get(row.id) || [],
  }));

  return jsonResponse({
    ok: true,
    ownerEmail: session.email,
    emailConfig: getEmailConfigSummary(env),
    enquiries,
  });
}

async function handleOwnerUpdateEnquiry(
  inquiryId: string,
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  const session = await authenticateOwnerRequest(request, env);
  if (!session) {
    return jsonResponse({ ok: false, error: 'Authentication required.' }, 401);
  }

  const bodyResult = await parseJsonBody(request);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = OwnerUpdateEnquirySchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return jsonResponse(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
      400
    );
  }

  const existing = await env.DB.prepare(
    `SELECT id, reference_code, full_name, email, service_interest, status
     FROM contact_inquiries
     WHERE id = ?
     LIMIT 1`
  )
    .bind(inquiryId)
    .first<{
      id: string;
      reference_code: string;
      full_name: string;
      email: string;
      service_interest: string;
      status: InquiryStatus;
    }>();

  if (!existing) {
    return jsonResponse({ ok: false, error: 'Enquiry not found.' }, 404);
  }

  const now = new Date().toISOString();
  const statusLabel = INQUIRY_STATUS_LABELS[parsed.data.status];
  const noteText =
    parsed.data.note ||
    `Enquiry status updated to ${statusLabel} by AVDIENT.`;

  let emailResult: EmailSendResult = {
    delivered: false,
    provider: getEmailConfigSummary(env).provider,
    status: 'unconfigured',
  };

  if (parsed.data.notifyCustomer) {
    emailResult = await sendCustomerStatusUpdateEmail(
      {
        referenceCode: existing.reference_code,
        fullName: existing.full_name,
        email: existing.email,
        serviceInterest: existing.service_interest,
        status: parsed.data.status,
        note: noteText,
      },
      env
    );
  }

  await env.DB.batch([
    env.DB.prepare(
      `UPDATE contact_inquiries
       SET status = ?, status_note = ?, updated_at = ?,
           email_status = CASE WHEN ? = 1 THEN ? ELSE email_status END,
           last_emailed_at = CASE WHEN ? = 1 THEN ? ELSE last_emailed_at END
       WHERE id = ?`
    ).bind(
      parsed.data.status,
      noteText,
      now,
      parsed.data.notifyCustomer ? 1 : 0,
      emailResult.status,
      emailResult.delivered ? 1 : 0,
      now,
      existing.id
    ),
    env.DB.prepare(
      `INSERT INTO inquiry_updates (
        id, inquiry_id, reference_code, status, note, notified_customer, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      crypto.randomUUID(),
      existing.id,
      existing.reference_code,
      parsed.data.status,
      noteText,
      emailResult.delivered ? 1 : 0,
      now
    ),
  ]);

  console.log(
    JSON.stringify({
      message: 'owner processed enquiry',
      referenceCode: existing.reference_code,
      status: parsed.data.status,
      notifyCustomer: parsed.data.notifyCustomer,
      emailStatus: parsed.data.notifyCustomer ? emailResult.status : 'skipped',
      emailError: emailResult.error || null,
    })
  );

  return jsonResponse({
    ok: true,
    referenceCode: existing.reference_code,
    status: parsed.data.status,
    statusLabel,
    note: noteText,
    updatedAt: now,
    emailDelivered: emailResult.delivered,
    emailStatus: parsed.data.notifyCustomer ? emailResult.status : 'skipped',
    emailError: emailResult.error,
  });
}

async function handleOwnerTestEmail(request: Request, env: WorkerEnv): Promise<Response> {
  const session = await authenticateOwnerRequest(request, env);
  if (!session) {
    return jsonResponse({ ok: false, error: 'Authentication required.' }, 401);
  }

  const result = await sendOwnerTestEmail(env);
  return jsonResponse(
    {
      ok: result.delivered,
      ...result,
    },
    result.delivered ? 200 : result.status === 'unconfigured' ? 400 : 502
  );
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (!url.pathname.startsWith('/api/')) {
      return new Response(null, { status: 404, headers: SECURITY_HEADERS });
    }

    try {
      if (url.pathname === '/api/health') {
        if (request.method !== 'GET') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return await handleHealthCheck(env);
      }

      if (url.pathname === '/api/contact') {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return await handleContactSubmission(request, env);
      }

      if (url.pathname === '/api/enquiries/track') {
        if (request.method !== 'GET') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return await handleTrackEnquiry(request, env);
      }

      if (url.pathname === '/api/owner/session') {
        if (request.method !== 'GET') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return await handleOwnerSession(request, env);
      }

      if (url.pathname === '/api/owner/login') {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return await handleOwnerLogin(request, env);
      }

      if (url.pathname === '/api/owner/logout') {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return jsonResponse({ ok: true }, 200, { 'Set-Cookie': buildLogoutCookieHeader(request) });
      }

      if (url.pathname === '/api/owner/enquiries') {
        if (request.method !== 'GET') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return await handleOwnerListEnquiries(request, env);
      }

      if (url.pathname.startsWith('/api/owner/enquiries/')) {
        if (request.method !== 'PATCH') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        const inquiryId = decodeURIComponent(
          url.pathname.slice('/api/owner/enquiries/'.length).replace(/\/+$/, '')
        );
        if (!inquiryId) {
          return jsonResponse({ ok: false, error: 'Missing enquiry ID.' }, 400);
        }
        return await handleOwnerUpdateEnquiry(inquiryId, request, env);
      }

      if (url.pathname === '/api/owner/test-email') {
        if (request.method !== 'POST') {
          return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
        }
        return await handleOwnerTestEmail(request, env);
      }

      return jsonResponse({ ok: false, error: 'API endpoint not found.' }, 404);
    } catch (error) {
      console.error(
        JSON.stringify({
          message: 'worker unhandled error',
          path: url.pathname,
          method: request.method,
          error: error instanceof Error ? error.message : String(error),
        })
      );
      return jsonResponse(
        {
          ok: false,
          error: 'Internal server error while processing request.',
        },
        500
      );
    }
  },
} satisfies ExportedHandler<WorkerEnv>;
