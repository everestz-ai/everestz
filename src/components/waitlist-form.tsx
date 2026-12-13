"use client";

import type { SubmitEvent } from "react";
import { useEffect, useState } from "react";
import { useTurnstile } from "@/hooks/use-turnstile";
import { cn } from "@/lib/utils";
import { MAX_EMAIL_LENGTH, normalizeEmail } from "@/lib/waitlist";

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type FormStatus = "idle" | "submitting" | "success";

export function WaitlistForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState("");
  const turnstile = useTurnstile(turnstileSiteKey);

  const isSubmitting = status === "submitting";
  const visibleError = error || turnstile.error;

  useEffect(() => {
    if (turnstile.token) setError("");
  }, [turnstile.token]);

  function fail(message: string) {
    setError(message);
    setStatus("idle");
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const email = normalizeEmail(formData.get("email"));
    if (!email) {
      fail("Enter a valid email address.");
      return;
    }

    if (!turnstileSiteKey) {
      fail("Verification is unavailable. Please try again later.");
      return;
    }

    if (!turnstile.token) {
      fail("Complete the verification, then try again.");
      return;
    }

    setStatus("submitting");
    setError("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company: formData.get("company"),
          turnstileToken: turnstile.token,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        fail(data?.error ?? "Something went wrong. Please try again shortly.");
        turnstile.reset();
        return;
      }

      turnstile.remove();
      setStatus("success");
    } catch {
      fail(
        "We couldn’t reach the waitlist. Check your connection and try again.",
      );
      turnstile.reset();
    }
  }

  if (status === "success") {
    return (
      <output className="mt-3 block border border-white/20 bg-white/5 px-3 py-2.5 text-[13px] leading-5 text-white sm:mt-4">
        You’re on the list. We’ll be in touch.
      </output>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      action="/api/waitlist"
      method="post"
      className="mt-3 sm:mt-4"
    >
      <label htmlFor="waitlist-email" className="sr-only">
        Email address
      </label>
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
        <input
          id="waitlist-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={MAX_EMAIL_LENGTH}
          placeholder="you@example.com"
          disabled={isSubmitting}
          aria-invalid={error ? true : undefined}
          className="min-w-0 flex-1 border border-white/20 bg-black/70 px-3 py-2 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/60 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "shrink-0 touch-manipulation bg-white px-4 py-2 text-[13px] font-semibold text-black transition-colors duration-300 hover:bg-zinc-300 disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 sm:py-2.5 sm:text-sm",
            "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
          )}
        >
          {isSubmitting ? "Joining…" : "Join waitlist"}
        </button>
      </div>

      <div
        aria-hidden="true"
        className="absolute left-[-9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="waitlist-company">Company</label>
        <input
          id="waitlist-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div ref={turnstile.containerRef} className="mt-2 min-h-16.25" />

      <p
        aria-live="polite"
        className={cn(
          "mt-2 text-xs leading-5",
          visibleError ? "text-red-300" : "text-zinc-400",
        )}
      >
        {visibleError || "Occasional updates about ohm. No spam."}
      </p>
    </form>
  );
}
