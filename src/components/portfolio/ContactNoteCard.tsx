"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import type { SiteConfig } from "@/data";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

type SendState = "idle" | "sending" | "sent" | "error";

function noteMailto(email: string, name: string, from: string, message: string) {
  const subject = encodeURIComponent(`Portfolio note from ${name || "a visitor"}`);
  const body = encodeURIComponent(`${message}\n\n${name}${from ? ` <${from}>` : ""}`);
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

/**
 * The open-correspondence letter. "Write me a note" turns it over to a short form; Send emails
 * the note through Web3Forms (a public access key, no server code). Without a key, or if sending
 * fails, the note opens in the visitor's email app instead, so it is never lost. Without
 * JavaScript the button stays a plain email link.
 */
export function ContactNoteCard({ site }: { site: SiteConfig }) {
  const [ready, setReady] = useState(false);
  const [flipped, setFlipped] = useState(false);
  // Set only after a click, so nothing animates on load; it names the direction of the turn.
  const [turn, setTurn] = useState<"over" | "back" | undefined>();
  // Follows the site Motion switch as well as the OS setting.
  const reduceMotion = usePrefersReducedMotion();
  const [state, setState] = useState<SendState>("idle");
  const [fallbackHref, setFallbackHref] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const writeRef = useRef<HTMLAnchorElement>(null);
  const emailHref = `mailto:${site.contactEmail}`;
  const firstName = site.displayName.split(" ")[0];

  useEffect(() => setReady(true), []);

  const focusFacingSide = (toForm: boolean) => (toForm ? nameRef.current : writeRef.current)?.focus({ preventScroll: true });

  const turnCard = (toForm: boolean) => {
    setFlipped(toForm);
    setTurn(toForm ? "over" : "back");
    // Focus moves once the card has finished turning: moving it mid-turn forces a layout
    // while the card animates. With reduced motion there is no turn to wait for.
    if (reduceMotion) window.setTimeout(() => focusFacingSide(toForm), 60);
  };

  const send = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const mailto = noteMailto(site.contactEmail, name, from, message);

    if (!site.contactFormKey) {
      window.location.href = mailto;
      return;
    }
    setState("sending");
    try {
      // Plain form data with no custom headers is a "simple" request, so the browser sends no
      // CORS preflight; Web3Forms refuses preflights. Its free plan only accepts browser requests.
      const payload = new FormData();
      payload.set("access_key", site.contactFormKey);
      payload.set("subject", `Portfolio note from ${name}`);
      payload.set("from_name", "Portfolio contact form");
      payload.set("name", name);
      payload.set("email", from);
      payload.set("message", message);
      if (data.get("botcheck")) payload.set("botcheck", "on");
      const response = await fetch(WEB3FORMS_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: payload });
      const result = (await response.json()) as { success?: boolean };
      if (!response.ok || !result.success) throw new Error("Web3Forms did not accept the note");
      setState("sent");
      form.reset();
    } catch {
      setFallbackHref(mailto);
      setState("error");
    }
  };

  return (
    <div className="note-flip" data-flipped={flipped} data-turn={turn} data-motion={reduceMotion ? "reduce" : "full"}>
      <div className="note-flip__inner" onAnimationEnd={(event) => { if (event.target === event.currentTarget) focusFacingSide(flipped); }}>
        <article className="contact-stationery correspondence-card note-flip__face note-flip__front" inert={flipped || undefined}>
          <div className="correspondence-topline"><span className="correspondence-label">Open correspondence</span><span className="correspondence-stamp" aria-hidden="true">N / A<br /><small>LET’S MAKE IT</small></span></div>
          <p className="correspondence-to">To: {site.displayName}</p>
          <h3>Got something<br />on your mind?</h3>
          <p>A role, a problem worth solving, or an idea you can’t leave alone. I’d love to hear it.</p>
          <a
            ref={writeRef}
            className="btn btn-primary correspondence-action"
            href={emailHref}
            aria-expanded={ready ? flipped : undefined}
            onClick={(event) => {
              if (!ready) return;
              event.preventDefault();
              turnCard(true);
            }}
          >
            <span aria-hidden="true" />Write me a note<span className="correspondence-action-arrow" aria-hidden="true">↗</span>
          </a>
          <p className="correspondence-address">{site.contactEmail}</p>
          <p className="correspondence-signature" aria-hidden="true">See you on the next page,<br /><strong>{firstName}.</strong></p>
        </article>

        <form className="contact-stationery note-flip__face note-flip__back" onSubmit={send} inert={!flipped || undefined} aria-labelledby="note-form-title">
          <div className="correspondence-topline">
            <span className="correspondence-label" id="note-form-title">A note to {firstName}</span>
            <button type="button" className="note-flip__back-link" onClick={() => turnCard(false)}>← Back to the letter</button>
          </div>
          {state === "sent" ? (
            <div className="note-form__sent" role="status">
              <p className="note-form__sent-title">Thank you. Your note is on its way.</p>
              <p>I read every note and reply from {site.contactEmail}.</p>
              <button type="button" className="btn btn-primary correspondence-action" onClick={() => { setState("idle"); turnCard(false); }}>
                <span aria-hidden="true" />Back to the letter
              </button>
            </div>
          ) : (
            <>
              <label>Your name<input ref={nameRef} type="text" name="name" autoComplete="name" minLength={2} maxLength={80} required /></label>
              <label>Your email<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
              <label>Your note<textarea name="message" rows={5} placeholder="A role, a problem, an idea…" minLength={10} maxLength={2000} required /></label>
              {/* Spam trap: people never see or fill it; bots tick it and Web3Forms drops the note. */}
              <input className="note-form__trap" type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" />
              <div className="note-form__actions">
                <button className="btn btn-primary correspondence-action" type="submit" disabled={state === "sending"}>
                  <span aria-hidden="true" />{state === "sending" ? "Sending…" : "Send note"}<span className="correspondence-action-arrow" aria-hidden="true">↗</span>
                </button>
                <p className="note-form__status" role="status">
                  {state === "error" ? <>That didn’t go through. <a href={fallbackHref}>Send it from your email app instead</a>.</> : null}
                </p>
              </div>
              <p className="note-form__fineprint">{site.contactFormKey ? "Sent securely through Web3Forms straight to my inbox." : "Opens your email app with the note ready to send."}</p>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
