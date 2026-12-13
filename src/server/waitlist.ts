import { getCloudflareContext } from "@opennextjs/cloudflare";
import { normalizeEmail } from "@/lib/waitlist";

const MAX_BODY_BYTES = 8 * 1024;
const UNAVAILABLE_MESSAGE =
  "The waitlist is temporarily unavailable. Please try again.";

interface WaitlistRequest {
  email?: unknown;
  company?: unknown;
}

interface WaitlistConfig {
  db: D1Database;
  rateLimiter: RateLimit;
}

function json(
  body: Record<string, unknown>,
  status = 200,
  headers?: HeadersInit,
) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");
  return Response.json(body, { status, headers: responseHeaders });
}

function unavailable() {
  return json({ error: UNAVAILABLE_MESSAGE }, 503);
}

function getConfig(env: CloudflareEnv): WaitlistConfig | null {
  if (!env.WAITLIST_DB || !env.WAITLIST_RATE_LIMITER) {
    console.error("Waitlist Cloudflare bindings are not configured");
    return null;
  }

  return {
    db: env.WAITLIST_DB,
    rateLimiter: env.WAITLIST_RATE_LIMITER,
  };
}

function getClientIp(request: Request): string {
  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",", 1)[0]
    ?.trim();
  return request.headers.get("cf-connecting-ip") ?? forwarded ?? "unknown";
}

async function parseRequest(
  request: Request,
): Promise<WaitlistRequest | Response> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return json({ error: "Request is too large." }, 413);
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
      const parsed: unknown = await request.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return json({ error: "Invalid request." }, 400);
      }
      return parsed as WaitlistRequest;
    }

    if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await request.formData();
      return {
        email: formData.get("email"),
        company: formData.get("company"),
      };
    }

    return json({ error: "Invalid request." }, 400);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
}

function isBot(request: WaitlistRequest): boolean {
  return typeof request.company === "string" && request.company.trim() !== "";
}

async function storeSignup(db: D1Database, email: string): Promise<void> {
  const result = await db
    .prepare(
      `INSERT INTO waitlist_signups (id, email, source, status, created_at)
       VALUES (?, ?, ?, 'pending', ?)
       ON CONFLICT (email) DO NOTHING`,
    )
    .bind(crypto.randomUUID(), email, "homepage-ohm", Date.now())
    .run();

  if (!result.success) {
    throw new Error("D1 insert was not successful");
  }
}

export async function handleWaitlistRequest(
  request: Request,
): Promise<Response> {
  const { env } = await getCloudflareContext({ async: true });
  const config = getConfig(env);
  if (!config) return unavailable();

  const clientIp = getClientIp(request);
  const { success: withinRateLimit } = await config.rateLimiter.limit({
    key: `waitlist:${clientIp}`,
  });
  if (!withinRateLimit) {
    return json(
      { error: "Too many attempts. Please wait a minute and try again." },
      429,
      { "Retry-After": "60" },
    );
  }

  const body = await parseRequest(request);
  if (body instanceof Response) return body;

  // Bots fill this hidden field; return success without writing anything.
  if (isBot(body)) return json({ ok: true });

  const email = normalizeEmail(body.email);
  if (!email) {
    return json({ error: "Enter a valid email address." }, 400);
  }

  try {
    await storeSignup(config.db, email);
  } catch (error) {
    console.error("Waitlist signup could not be stored", error);
    return json(
      { error: "Something went wrong. Please try again shortly." },
      500,
    );
  }

  // Existing and new signups intentionally receive the same response.
  return json({ ok: true });
}
