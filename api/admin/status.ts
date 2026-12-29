export const config = { runtime: "edge" };

type AvailabilityMode = "open_fulltime" | "open_project" | "unavailable";

type AdminPayload =
  | { action: "login"; password?: string }
  | { action: "logout" }
  | {
      action: "update";
      mode?: unknown;
      noteId?: string;
      noteEn?: string;
      showCvDownload?: boolean;
      showProfilePhoto?: boolean;
    };

const STORAGE_KEY = "portfolio:availability";
const HISTORY_KEY = "portfolio:availability:history";
const CONTACT_COUNT_KEY = "portfolio:contact:count";
const CONTACT_LAST_KEY = "portfolio:contact:lastAt";
const COOKIE_NAME = "portfolio_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const ALLOWED_ORIGINS = new Set([
  "https://suryani-lestari.my.id",
  "https://www.suryani-lestari.my.id",
  "https://suryani-s-qa-portfolio.vercel.app",
]);

const PREVIEW_ORIGIN_PATTERN = /^https:\/\/suryani-s-qa-portfolio(?:-[a-z0-9-]+)?\.vercel\.app$/;

const isAllowedOrigin = (origin: string) =>
  ALLOWED_ORIGINS.has(origin) || PREVIEW_ORIGIN_PATTERN.test(origin);

const isValidMode = (value: unknown): value is AvailabilityMode =>
  value === "open_fulltime" || value === "open_project" || value === "unavailable";

const json = (body: unknown, status = 200, extraHeaders?: HeadersInit) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });

const constantTimeEqual = (a: string, b: string) => {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i += 1) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
};

const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

const signToken = async (exp: number, secret: string) => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(String(exp)));
  return `${exp}.${toHex(sig)}`;
};

const verifyToken = async (token: string | undefined, secret: string) => {
  if (!token) return false;
  const [expStr, sigHex] = token.split(".");
  const exp = Number(expStr);
  if (!expStr || !sigHex || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expected = await signToken(exp, secret);
  return constantTimeEqual(token, expected);
};

const getCookie = (request: Request, name: string) => {
  const raw = request.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
};

const buildSessionCookie = (value: string, maxAge: number) =>
  `${COOKIE_NAME}=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;

const getRedisConfig = () => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
};

const redisGet = async (key: string): Promise<string | null> => {
  const cfg = getRedisConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | null };
    return data.result ?? null;
  } catch {
    return null;
  }
};

const redisSet = async (key: string, value: string): Promise<boolean> => {
  const cfg = getRedisConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(`${cfg.url}/set/${encodeURIComponent(key)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "text/plain; charset=utf-8",
      },
      body: value,
    });
    return res.ok;
  } catch {
    return false;
  }
};

const parseHistory = (raw: string | null) => {
  if (!raw) return [];
  try {
    let parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "string") parsed = JSON.parse(parsed);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default async function handler(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin && !isAllowedOrigin(origin)) {
    return json({ ok: false, error: "forbidden_origin" }, 403);
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET || adminPassword;
  const storageConfigured = Boolean(getRedisConfig());

  if (request.method === "GET") {
    if (!adminPassword || !sessionSecret) {
      return json({ ok: true, authenticated: false, configured: false, storageConfigured });
    }
    const token = getCookie(request, COOKIE_NAME);
    const authenticated = await verifyToken(token, sessionSecret);
    if (!authenticated) {
      return json({ ok: true, authenticated: false, configured: true, storageConfigured });
    }

    const [historyRaw, contactCountRaw, contactLastAt] = await Promise.all([
      redisGet(HISTORY_KEY),
      redisGet(CONTACT_COUNT_KEY),
      redisGet(CONTACT_LAST_KEY),
    ]);

    return json({
      ok: true,
      authenticated: true,
      configured: true,
      storageConfigured,
      history: parseHistory(historyRaw),
      contactStats: {
        count: Number(contactCountRaw ?? 0) || 0,
        lastAt: contactLastAt ?? undefined,
      },
    });
  }

  if (request.method !== "POST") {
    return json({ ok: false, error: "method_not_allowed" }, 405);
  }

  if (!adminPassword || !sessionSecret) {
    return json({ ok: false, error: "admin_not_configured" }, 503);
  }

  let payload: AdminPayload;
  try {
    payload = (await request.json()) as AdminPayload;
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  if (payload.action === "logout") {
    return json({ ok: true }, 200, { "set-cookie": buildSessionCookie("", 0) });
  }

  if (payload.action === "login") {
    const candidate = typeof payload.password === "string" ? payload.password : "";
    if (!candidate || !constantTimeEqual(candidate, adminPassword)) {
      return json({ ok: false, error: "invalid_credentials" }, 401);
    }
    const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
    const token = await signToken(exp, sessionSecret);
    return json({ ok: true, authenticated: true }, 200, {
      "set-cookie": buildSessionCookie(token, SESSION_TTL_SECONDS),
    });
  }

  if (payload.action === "update") {
    const token = getCookie(request, COOKIE_NAME);
    const authenticated = await verifyToken(token, sessionSecret);
    if (!authenticated) {
      return json({ ok: false, error: "unauthorized" }, 401);
    }

    if (!isValidMode(payload.mode)) {
      return json({ ok: false, error: "invalid_mode" }, 400);
    }

    if (!getRedisConfig()) {
      return json({ ok: false, error: "storage_not_configured" }, 503);
    }

    const statusObj = {
      mode: payload.mode,
      noteId: typeof payload.noteId === "string" ? payload.noteId.trim().slice(0, 140) : "",
      noteEn: typeof payload.noteEn === "string" ? payload.noteEn.trim().slice(0, 140) : "",
      showCvDownload: payload.showCvDownload !== false,
      showProfilePhoto: payload.showProfilePhoto !== false,
      updatedAt: new Date().toISOString(),
    };

    const saved = await redisSet(STORAGE_KEY, JSON.stringify(statusObj));
    if (!saved) {
      return json({ ok: false, error: "storage_failed" }, 502);
    }

    const prevHistory = parseHistory(await redisGet(HISTORY_KEY));
    const nextHistory = [statusObj, ...prevHistory].slice(0, 5);
    await redisSet(HISTORY_KEY, JSON.stringify(nextHistory));

    return json({ ok: true, status: statusObj, history: nextHistory });
  }

  return json({ ok: false, error: "invalid_action" }, 400);
}
