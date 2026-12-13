/// <reference types="@cloudflare/workers-types" />

interface CloudflareEnv {
  WAITLIST_DB: D1Database;
  WAITLIST_RATE_LIMITER: RateLimit;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_ALLOWED_HOSTNAMES?: string;
}
