import { applyD1Migrations, type D1Migration } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it } from 'vitest';
import worker from './index';

const testEnv = env as Env & { TEST_MIGRATIONS: D1Migration[] };

describe('AVDIENT Pages API Worker', () => {
  beforeAll(async () => {
    await applyD1Migrations(env.DB, testEnv.TEST_MIGRATIONS);
  });

  it('returns healthy database status on GET /api/health', async () => {
    const response = await worker.fetch(new Request('http://localhost/api/health'), env);
    expect(response.status).toBe(200);

    const payload = (await response.json()) as {
      ok: boolean;
      service: string;
      database: string;
    };
    expect(payload.ok).toBe(true);
    expect(payload.service).toBe('avdient-api');
    expect(payload.database).toBe('connected');
  });

  it('validates and stores contact enquiry in D1 on POST /api/contact', async () => {
    const response = await worker.fetch(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Ada Lovelace',
          email: 'ada@analytical.io',
          company: 'Analytical Systems',
          serviceInterest: 'AI Integration',
          budgetRange: '$15,000 – $40,000 (Full SaaS / AI System)',
          timeline: 'Standard (1–2 months)',
          projectBrief:
            'Building an enterprise AI reasoning assistant with grounded citations and analytics.',
        }),
      }),
      env
    );

    expect(response.status).toBe(201);
    const body = (await response.json()) as {
      ok: boolean;
      id: string;
      referenceCode: string;
    };
    expect(body.ok).toBe(true);
    expect(body.referenceCode).toMatch(/^AVD-[A-Z0-9]{6}$/);

    const saved = await env.DB.prepare(
      'SELECT full_name, email, service_interest, status FROM contact_inquiries WHERE id = ?'
    )
      .bind(body.id)
      .first<{
        full_name: string;
        email: string;
        service_interest: string;
        status: string;
      }>();

    expect(saved).toEqual({
      full_name: 'Ada Lovelace',
      email: 'ada@analytical.io',
      service_interest: 'AI Integration',
      status: 'new',
    });
  });

  it('rejects invalid payloads with 400 status', async () => {
    const response = await worker.fetch(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'A',
          email: 'not-an-email',
          serviceInterest: 'Web',
          projectBrief: 'Too short',
        }),
      }),
      env
    );

    expect(response.status).toBe(400);
    const body = (await response.json()) as { ok: boolean; error: string };
    expect(body.ok).toBe(false);
    expect(body.error).toBeTruthy();
  });

  it('rejects GET /api/contact to protect enquiry privacy', async () => {
    const response = await worker.fetch(new Request('http://localhost/api/contact'), env);
    expect(response.status).toBe(405);
  });

  it('returns 404 for unknown API routes', async () => {
    const response = await worker.fetch(new Request('http://localhost/api/does-not-exist'), env);
    expect(response.status).toBe(404);
  });
});
