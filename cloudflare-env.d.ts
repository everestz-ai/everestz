/// <reference types="@cloudflare/workers-types" />

interface CloudflareEnv {
  WAITLIST_DB: D1Database;
  WAITLIST_RATE_LIMITER: RateLimit;
}
