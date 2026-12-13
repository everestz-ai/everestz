import { TURNSTILE_ACTION } from "@/lib/waitlist";

interface TurnstileVerification {
  success: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
}

interface VerifyTurnstileOptions {
  secret: string;
  token: string;
  remoteIp: string;
  allowedHostnames: ReadonlySet<string>;
}

export async function verifyTurnstile({
  secret,
  token,
  remoteIp,
  allowedHostnames,
}: VerifyTurnstileOptions): Promise<boolean> {
  if (allowedHostnames.size === 0) {
    console.error("Turnstile allowed hostnames are not configured");
    return false;
  }

  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (remoteIp !== "unknown") body.set("remoteip", remoteIp);

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body,
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!response.ok) return false;

    const result = (await response.json()) as TurnstileVerification;
    return (
      result.success &&
      result.action === TURNSTILE_ACTION &&
      typeof result.hostname === "string" &&
      allowedHostnames.has(result.hostname.toLowerCase())
    );
  } catch (error) {
    console.error("Turnstile verification failed", error);
    return false;
  }
}
