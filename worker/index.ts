import { z } from 'zod';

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

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: SECURITY_HEADERS,
  });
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

async function handleHealthCheck(env: Env): Promise<Response> {
  await env.DB.prepare('SELECT 1 AS ok').first();
  return jsonResponse({
    ok: true,
    service: 'avdient-api',
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
}

async function handleContactSubmission(request: Request, env: Env): Promise<Response> {
  const contentLength = request.headers.get('content-length');
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload exceeds maximum allowed size.' }, 413);
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse({ ok: false, error: 'Unable to read request body.' }, 400);
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload exceeds maximum allowed size.' }, 413);
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawText);
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  const parsed = ContactPayloadSchema.safeParse(rawJson);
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
    console.log(
      JSON.stringify({
        message: 'contact honeypot triggered',
        sourcePage: data.sourcePage,
      })
    );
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
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
  )
    .bind(
      id,
      referenceCode,
      data.fullName,
      data.email.toLowerCase(),
      data.company || null,
      data.serviceInterest,
      data.budgetRange || null,
      data.timeline || null,
      data.projectBrief,
      data.sourcePage || 'contact',
      createdAt
    )
    .run();

  console.log(
    JSON.stringify({
      message: 'contact enquiry stored',
      referenceCode,
      serviceInterest: data.serviceInterest,
      sourcePage: data.sourcePage,
    })
  );

  return jsonResponse(
    {
      ok: true,
      id,
      referenceCode,
      createdAt,
    },
    201
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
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
} satisfies ExportedHandler<Env>;

