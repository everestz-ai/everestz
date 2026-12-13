"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TURNSTILE_ACTION } from "@/lib/waitlist";

interface TurnstileOptions {
  sitekey: string;
  action: string;
  theme: "dark";
  size: "flexible";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
  "timeout-callback": () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let turnstileLoader: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileLoader) return turnstileLoader;

  turnstileLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;

    script.onload = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        turnstileLoader = null;
        reject(new Error("Turnstile loaded without its browser API"));
      }
    };
    script.onerror = () => {
      script.remove();
      turnstileLoader = null;
      reject(new Error("Turnstile failed to load"));
    };

    document.head.appendChild(script);
  });

  return turnstileLoader;
}

export function useTurnstile(siteKey: string | undefined) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  const remove = useCallback(() => {
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
    setToken("");
  }, []);

  useEffect(() => {
    if (!siteKey) return;

    let disposed = false;

    loadTurnstile()
      .then((turnstile) => {
        const container = containerRef.current;
        if (disposed || !container) return;

        widgetIdRef.current = turnstile.render(container, {
          sitekey: siteKey,
          action: TURNSTILE_ACTION,
          theme: "dark",
          size: "flexible",
          callback: setToken,
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
          "timeout-callback": () => setToken(""),
        });
      })
      .catch(() => {
        if (disposed) return;
        setError(
          "Verification could not load. Refresh the page and try again.",
        );
      });

    return () => {
      disposed = true;
      remove();
    };
  }, [siteKey, remove]);

  return { containerRef, token, error, remove, reset };
}
