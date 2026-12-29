export const config = { runtime: "edge" };

type AvailabilityMode = "open_fulltime" | "open_project" | "unavailable";

type AvailabilityStatus = {
  mode: AvailabilityMode;
  noteId?: string;
  noteEn?: string;
  showCvDownload?: boolean;
  showProfilePhoto?: boolean;
  updatedAt?: string;
};

const DEFAULT_STATUS: AvailabilityStatus = {
  mode: "open_fulltime",
  showCvDownload: true,
  showProfilePhoto: true,
};
const STORAGE_KEY = "portfolio:availability";

const isValidMode = (value: unknown): value is AvailabilityMode =>
  value === "open_fulltime" || value === "open_project" || value === "unavailable";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "GET") {
    return json({ ok: false, error: "method_not_allowed" }, 405);
  }

  const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    return json(DEFAULT_STATUS);
  }

  try {
    const res = await fetch(`${redisUrl.replace(/\/$/, "")}/get/${encodeURIComponent(STORAGE_KEY)}`, {
      headers: { Authorization: `Bearer ${redisToken}` },
    });
    if (!res.ok) return json(DEFAULT_STATUS);

    const data = (await res.json()) as { result?: string | null };
    if (!data.result) return json(DEFAULT_STATUS);

    let parsed: unknown = JSON.parse(data.result);
    if (typeof parsed === "string") {
      parsed = JSON.parse(parsed);
    }
    const statusObj = parsed as Partial<AvailabilityStatus>;
    if (!statusObj || typeof statusObj !== "object" || !isValidMode(statusObj.mode)) {
      return json(DEFAULT_STATUS);
    }

    return json({
      mode: statusObj.mode,
      noteId: typeof statusObj.noteId === "string" ? statusObj.noteId : undefined,
      noteEn: typeof statusObj.noteEn === "string" ? statusObj.noteEn : undefined,
      showCvDownload: statusObj.showCvDownload !== false,
      showProfilePhoto: statusObj.showProfilePhoto !== false,
      updatedAt: typeof statusObj.updatedAt === "string" ? statusObj.updatedAt : undefined,
    });
  } catch {
    return json(DEFAULT_STATUS);
  }
}
