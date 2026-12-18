"use client";

import { useEffect, useRef, useState } from "react";

type GoogleIdentity = {
  initialize(options: {
    client_id: string;
    nonce: string;
    auto_select: boolean;
    callback: (result: { credential: string }) => void;
  }): void;
  renderButton(container: HTMLElement, options: Record<string, string>): void;
};

export default function GoogleRegister() {
  const host = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const container = host.current!;
    let script: HTMLScriptElement | undefined;
    setMessage("Loading Google…");
    async function load() {
      const res = await fetch("/auth/config", {
        method: "POST", headers: { "X-TIG": "1" }, signal,
      });
      if (!res.ok) throw Error();
      const { clientId, nonce } = await res.json();
      if (signal.aborted) return;
      if (!clientId) {
        setMessage("Google sign-in is not configured for this site yet.");
        return;
      }
      const googleID = () =>
        (window as Window & { google?: { accounts: { id: GoogleIdentity } } }).google?.accounts.id;
      if (!googleID()) {
        await new Promise<void>((resolve, reject) => {
          script = document.createElement("script");
          script.src = "https://accounts.google.com/gsi/client?hl=en";
          script.onload = () => resolve();
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      if (signal.aborted) return;
      const google = googleID();
      if (!google) throw Error();
      google.initialize({
        client_id: clientId, nonce, auto_select: false,
        callback: async ({ credential }) => {
          if (signal.aborted || !container.closest("dialog")?.open) return;
          setMessage("Signing in…");
          try {
            const response = await fetch("/auth/google", {
              method: "POST", signal,
              headers: { "Content-Type": "application/json", "X-TIG": "1" },
              body: JSON.stringify({ credential }),
            });
            if (!response.ok) {
              const reason = (await response.text()).trim();
              if (signal.aborted) return;
              if (reason === "clock") setMessage("Your computer clock is behind Google. Sync the clock and try again.");
              else if (reason === "keys") setMessage("The server could not load Google's signing keys. Please try again.");
              else if (reason === "expired" || response.status === 400) setMessage("This sign-in request expired. Try again to start a new one.");
              else if (response.status >= 500) setMessage("The server could not save your profile. Please try again.");
              else setMessage("Google verification failed. Start a new sign-in request.");
              return;
            }
            location.reload();
          } catch {
            if (!signal.aborted) setMessage("Could not reach the local server. Please try again.");
          }
        },
      });
      google.renderButton(container, {
        type: "standard", size: "large", theme: "outline", text: "continue_with", locale: "en",
      });
      setMessage("");
    }
    load().catch(() => {
      if (!signal.aborted) setMessage("Could not load Google sign-in. Check your connection.");
    });
    return () => {
      controller.abort();
      script?.remove();
      container.replaceChildren();
    };
  }, [attempt]);

  return (
    <section className="google-register">
      <h3>Google Account</h3>
      <p>Choose your Google Account to create a profile or sign in. Your name will appear on ideas you publish.</p>
      <div ref={host} />
      {message && <p role="status">{message}</p>}
      {message && !message.endsWith("…") && (
        <button className="underline" onClick={() => retry(attempt + 1)}>Try again</button>
      )}
    </section>
  );
}
