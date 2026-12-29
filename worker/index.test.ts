import { applyD1Migrations, type D1Migration } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import worker from './index';
import type { WorkerEnv } from './types';

const testEnv = env as WorkerEnv & { TEST_MIGRATIONS: D1Migration[] };

function buildOwnerEnv(overrides: Partial<WorkerEnv> = {}): WorkerEnv {
  return {
    ...env,
    OWNER_EMAIL: 'avdientbusiness@gmail.com',
    OWNER_PASSWORD: 'test-owner-password-123',
    SESSION_SECRET: 'test-session-secret-key-abc',
    ...overrides,
  };
}

describe('AVDIENT Pages API Worker', () => {
  beforeAll(async () => {
    await applyD1Migrations(env.DB, testEnv.TEST_MIGRATIONS);
  });

  it('returns healthy database status on GET /api/health', async () => {
    const response = await worker.fetch(new Request('http://localhost/api/health'), buildOwnerEnv());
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

  it('validates, stores enquiry in D1, sends company+customer emails, and tracks by code', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    try {
      const runtimeEnv = buildOwnerEnv({
        APPS_SCRIPT_WEBHOOK_URL: 'https://script.google.com/macros/s/test/exec',
        APPS_SCRIPT_SECRET: 'hook-secret',
      });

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
        runtimeEnv
      );

      expect(response.status).toBe(201);
      const body = (await response.json()) as {
        ok: boolean;
        id: string;
        referenceCode: string;
        emailStatus: string;
      };
      expect(body.ok).toBe(true);
      expect(body.referenceCode).toMatch(/^AVD-[A-Z0-9]{6}$/);
      expect(body.emailStatus).toBe('sent');
      expect(fetchMock).toHaveBeenCalledTimes(2);

      // Public Track Enquiry should return sanitized status & timeline without leaking customer email
      const trackRes = await worker.fetch(
        new Request(`http://localhost/api/enquiries/track?code=${body.referenceCode}`),
        runtimeEnv
      );
      expect(trackRes.status).toBe(200);
      const trackJson = (await trackRes.json()) as {
        ok: boolean;
        enquiry: {
          referenceCode: string;
          serviceInterest: string;
          status: string;
          email?: string;
          timeline: Array<{ status: string; note: string }>;
        };
      };
      expect(trackJson.ok).toBe(true);
      expect(trackJson.enquiry.referenceCode).toBe(body.referenceCode);
      expect(trackJson.enquiry.status).toBe('new');
      expect(trackJson.enquiry.email).toBeUndefined();
      expect(trackJson.enquiry.timeline.length).toBeGreaterThanOrEqual(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('requires owner auth to list or process enquiries and emails customer on update', async () => {
    const runtimeEnv = buildOwnerEnv({
      APPS_SCRIPT_WEBHOOK_URL: 'https://script.google.com/macros/s/test/exec',
    });

    // Unauthenticated access must fail with 401
    const unauth = await worker.fetch(
      new Request('http://localhost/api/owner/enquiries'),
      runtimeEnv
    );
    expect(unauth.status).toBe(401);

    // Wrong password rejected
    const badLogin = await worker.fetch(
      new Request('http://localhost/api/owner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'avdientbusiness@gmail.com',
          password: 'wrong-password',
        }),
      }),
      runtimeEnv
    );
    expect(badLogin.status).toBe(401);

    // Valid login sets HttpOnly cookie
    const goodLogin = await worker.fetch(
      new Request('http://localhost/api/owner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'avdientbusiness@gmail.com',
          password: 'test-owner-password-123',
        }),
      }),
      runtimeEnv
    );
    expect(goodLogin.status).toBe(200);
    const setCookie = goodLogin.headers.get('Set-Cookie') || '';
    const cookiePair = setCookie.split(';')[0];
    expect(cookiePair).toContain('avdient_owner_session=');

    // List enquiries using session cookie
    const listRes = await worker.fetch(
      new Request('http://localhost/api/owner/enquiries', {
        headers: { Cookie: cookiePair },
      }),
      runtimeEnv
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      ok: boolean;
      enquiries: Array<{ id: string; referenceCode: string }>;
    };
    expect(listJson.ok).toBe(true);
    expect(listJson.enquiries.length).toBeGreaterThanOrEqual(1);

    const target = listJson.enquiries[0];
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    try {
      const updateRes = await worker.fetch(
        new Request(`http://localhost/api/owner/enquiries/${target.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookiePair,
          },
          body: JSON.stringify({
            status: 'in_progress',
            note: 'Architecture review complete; sprint kickoff scheduled.',
            notifyCustomer: true,
          }),
        }),
        runtimeEnv
      );
      expect(updateRes.status).toBe(200);
      const updateJson = (await updateRes.json()) as {
        ok: boolean;
        status: string;
        emailDelivered: boolean;
      };
      expect(updateJson.ok).toBe(true);
      expect(updateJson.status).toBe('in_progress');
      expect(updateJson.emailDelivered).toBe(true);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Track endpoint reflects updated status and owner note immediately
      const trackAfter = await worker.fetch(
        new Request(`http://localhost/api/enquiries/track?code=${target.referenceCode}`),
        runtimeEnv
      );
      const trackAfterJson = (await trackAfter.json()) as {
        enquiry: { status: string; statusNote: string; timeline: Array<{ note: string }> };
      };
      expect(trackAfterJson.enquiry.status).toBe('in_progress');
      expect(trackAfterJson.enquiry.statusNote).toContain('sprint kickoff scheduled');
      expect(trackAfterJson.enquiry.timeline.length).toBeGreaterThanOrEqual(2);
    } finally {
      vi.unstubAllGlobals();
    }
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
      buildOwnerEnv()
    );

    expect(response.status).toBe(400);
  });

  it('rejects GET /api/contact to protect enquiry privacy', async () => {
    const response = await worker.fetch(
      new Request('http://localhost/api/contact'),
      buildOwnerEnv()
    );
    expect(response.status).toBe(405);
  });

  it('returns 404 for unknown API routes', async () => {
    const response = await worker.fetch(
      new Request('http://localhost/api/does-not-exist'),
      buildOwnerEnv()
    );
    expect(response.status).toBe(404);
  });
});
