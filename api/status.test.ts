import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import getStatus from "./status";
import adminHandler from "./admin/status";

const ORIGIN = "https://suryani-lestari.my.id";

describe("api/status & api/admin/status", () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.ADMIN_PASSWORD = "super-secret-password";
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "upstash-token";
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("returns default open_fulltime when Upstash env is not configured", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    const res = await getStatus(new Request(`${ORIGIN}/api/status`, { method: "GET" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      mode: "open_fulltime",
      showCvDownload: true,
      showProfilePhoto: true,
    });
  });

  it("returns stored open_project status from Upstash", async () => {
    vi.mocked(globalThis.fetch).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: JSON.stringify({ mode: "open_project", noteId: "Akhir pekan saja" }),
        }),
        { status: 200 }
      )
    );
    const res = await getStatus(new Request(`${ORIGIN}/api/status`, { method: "GET" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      mode: "open_project",
      noteId: "Akhir pekan saja",
      showCvDownload: true,
      showProfilePhoto: true,
    });
  });

  it("rejects invalid admin login with 401", async () => {
    const res = await adminHandler(
      new Request(`${ORIGIN}/api/admin/status`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: ORIGIN },
        body: JSON.stringify({ action: "login", password: "wrong" }),
      })
    );
    expect(res.status).toBe(401);
  });

  it("rejects unauthenticated status update with 401", async () => {
    const res = await adminHandler(
      new Request(`${ORIGIN}/api/admin/status`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: ORIGIN },
        body: JSON.stringify({ action: "update", mode: "open_project" }),
      })
    );
    expect(res.status).toBe(401);
  });

  it("logs in, sets session cookie, and allows updating availability mode", async () => {
    const loginRes = await adminHandler(
      new Request(`${ORIGIN}/api/admin/status`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: ORIGIN },
        body: JSON.stringify({ action: "login", password: "super-secret-password" }),
      })
    );
    expect(loginRes.status).toBe(200);
    const setCookie = loginRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("portfolio_admin_session=");
    const cookiePair = setCookie.split(";")[0];

    vi.mocked(globalThis.fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: "OK" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: null }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: "OK" }), { status: 200 }));

    const updateRes = await adminHandler(
      new Request(`${ORIGIN}/api/admin/status`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: ORIGIN,
          cookie: cookiePair,
        },
        body: JSON.stringify({
          action: "update",
          mode: "open_project",
          noteId: "Proyek sampingan QA",
          noteEn: "Side QA projects only",
          showCvDownload: false,
        }),
      })
    );
    expect(updateRes.status).toBe(200);
    const body = (await updateRes.json()) as {
      ok: boolean;
      status: { mode: string; noteId: string; noteEn: string; showCvDownload: boolean };
      history: unknown[];
    };
    expect(body.ok).toBe(true);
    expect(body.status.mode).toBe("open_project");
    expect(body.status.noteId).toBe("Proyek sampingan QA");
    expect(body.status.showCvDownload).toBe(false);
    expect(body.history).toHaveLength(1);

    const setCall = vi.mocked(globalThis.fetch).mock.calls[0];
    const sentBody = (setCall?.[1] as RequestInit)?.body as string;
    expect(JSON.parse(sentBody)).toMatchObject({ mode: "open_project", showCvDownload: false });
  });

  it("unwraps legacy double-encoded JSON from Upstash in GET /api/status", async () => {
    vi.mocked(globalThis.fetch).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: JSON.stringify(JSON.stringify({ mode: "open_project", showCvDownload: false })),
        }),
        { status: 200 }
      )
    );
    const res = await getStatus(new Request(`${ORIGIN}/api/status`, { method: "GET" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      mode: "open_project",
      showCvDownload: false,
      showProfilePhoto: true,
    });
  });
});
