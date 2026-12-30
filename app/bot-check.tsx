"use client";

import { useEffect, useRef } from "react";
import { TURNSTILE_SITE_KEY } from "@/lib/brand";

type Turnstile = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<Turnstile> | undefined;

function load(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve((window as unknown as { turnstile: Turnstile }).turnstile);
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("blocked"));
    };
    document.head.append(script);
  });
  return loading;
}

/** Cloudflare Turnstile. Usually invisible; it only shows a box when it is unsure. */
export default function BotCheck({ onToken, onProblem }: { onToken: (token: string) => void; onProblem: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onToken, onProblem });
  useEffect(() => {
    handlers.current = { onToken, onProblem };
  });

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let id: string | undefined;
    let api: Turnstile | undefined;
    let gone = false;
    load().then(
      (turnstile) => {
        if (gone || !box.current) return;
        api = turnstile;
        id = turnstile.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          appearance: "interaction-only",
          size: "flexible",
          theme: "light",
          callback: (token: string) => handlers.current.onToken(token),
          "expired-callback": () => {
            handlers.current.onToken("");
            if (id) turnstile.reset(id);
          },
          "error-callback": () => handlers.current.onProblem(),
        });
      },
      () => !gone && handlers.current.onProblem(),
    );
    return () => {
      gone = true;
      handlers.current.onToken("");
      if (id) api?.remove(id);
    };
  }, []);

  return <div ref={box} className="bot-check" />;
}
