"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { assets, type SiteConfig } from "@/data";
import { ContactNoteCard } from "./ContactNoteCard";
import { MotionReveal } from "./MotionReveal";

type ContactSectionProps = {
  site: SiteConfig;
  lab?: boolean;
};

function hasWebFormEndpoint(endpoint: string) {
  try {
    return ["https:", "http:"].includes(new URL(endpoint).protocol);
  } catch {
    return false;
  }
}

/** The email link with a copy icon beside it; the status line reports the real result. */
function EmailRow({ email, children }: { email: string; children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<"idle" | "copying" | "copied" | "error">("idle");
  useEffect(() => setReady(true), []);

  const copy = async () => {
    if (state === "copying") return;
    setState("copying");
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("error");
    }
  };

  return <div className="contact-email-row" data-copy-state={state}>
    {children}
    {ready ? <button className="contact-copy-email" type="button" onClick={copy} aria-label="Copy email address" title="Copy email address" aria-disabled={state === "copying"}>
      <span className="contact-copy-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M8 7V4h11v14h-3M4 8h11v13H4z" /></svg></span>
      <span className="contact-copy-check" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="m3 10 4 4 10-10" /></svg></span>
    </button> : null}
    <p className="contact-copy-status" role="status" aria-atomic="true">
      {state === "copied" ? "Copied." : state === "error" ? "Couldn’t copy here. Select the address instead." : state === "copying" ? "Copying…" : ""}
    </p>
  </div>;
}

export function ContactSection({ site, lab = false }: ContactSectionProps) {
  const emailHref = `mailto:${site.contactEmail}`;
  const phoneHref = `tel:${site.contactPhone.replace(/[^\d+]/g, "")}`;

  return (
    <section id="contact" className="scene section contact-section contact-premium" aria-labelledby="contact-title">
      <MotionReveal className="contact-copy" rotate={false}>
        <p className="folio-kicker">06 / The next page</p>
        <h2 id="contact-title" className="folio-title">Let<span className="title-apostrophe">’</span>s build<br />something real.</h2>
        <p>I’m open to backend, AI infrastructure, and software engineering roles, and to work on the systems people rely on every day.</p>
        <p className="contact-invitation">A good conversation is a good place to start.</p>
        <div className="contact-links">
          {site.contactEmail ? <EmailRow email={site.contactEmail}><a className="contact-link" href={emailHref}><Image src={assets.doodles.mail} alt="" width={34} height={34} aria-hidden="true" /><span>{site.contactEmail}</span></a></EmailRow> : null}
          {site.contactPhone ? <a className="contact-link" href={phoneHref}><Image src={assets.doodles.phone} alt="" width={34} height={34} aria-hidden="true" /><span>{site.contactPhone}</span></a> : null}
          {site.githubUrl ? <a className="contact-link" href={site.githubUrl} target="_blank" rel="noreferrer"><Image src={assets.doodles.github} alt="" width={34} height={34} aria-hidden="true" /><span>GitHub <span aria-hidden="true">↗</span></span></a> : null}
          {site.linkedinUrl ? <a className="contact-link" href={site.linkedinUrl} target="_blank" rel="noreferrer"><Image src={assets.doodles.linkedin} alt="" width={34} height={34} aria-hidden="true" /><span>LinkedIn <span aria-hidden="true">↗</span></span></a> : null}
        </div>
      </MotionReveal>
      <MotionReveal className="contact-form-wrap" delay={0.08} rotate={false}>
        {lab && site.contactEmail ? (
          // Lab proposal: the letter turns over to a short form.
          <ContactNoteCard site={site} />
        ) : hasWebFormEndpoint(site.contactFormEndpoint) ? (
          <form className="contact-form contact-stationery" action={site.contactFormEndpoint} method={site.contactFormMethod}>
            <p className="correspondence-label">A note to {site.displayName.split(" ")[0]}</p>
            <p className="contact-form-hint">All fields are required.</p>
            <label>Name<input type="text" name="name" placeholder="Your name" autoComplete="name" minLength={2} maxLength={80} required /></label>
            <label>Email<input type="email" name="email" placeholder="your@email.com" autoComplete="email" maxLength={254} required /></label>
            <label>Message<textarea name="message" rows={5} placeholder="Tell me about the project, role, or idea." minLength={10} maxLength={2000} required /></label>
            <button className="btn btn-primary" type="submit"><span aria-hidden="true" />Send Note</button>
          </form>
        ) : (
          <article className="contact-stationery correspondence-card">
            <div className="correspondence-topline"><span className="correspondence-label">Open correspondence</span><span className="correspondence-stamp" aria-hidden="true">N / A<br /><small>LET’S MAKE IT</small></span></div>
            <p className="correspondence-to">To: {site.displayName}</p>
            <h3>Got something<br />on your mind?</h3>
            <p>A role, a problem worth solving, or an idea you can’t leave alone. I’d love to hear it.</p>
            <a className="btn btn-primary correspondence-action" href={site.contactEmail ? emailHref : site.githubUrl} target={site.contactEmail ? undefined : "_blank"} rel={site.contactEmail ? undefined : "noreferrer"}>
              <span aria-hidden="true" />{site.contactEmail ? "Write me a note" : "Find me on GitHub"}<span className="correspondence-action-arrow" aria-hidden="true">↗</span>
            </a>
            {site.contactEmail ? <p className="correspondence-address">{site.contactEmail}</p> : null}
            <p className="correspondence-signature" aria-hidden="true">See you on the next page,<br /><strong>Nikhil.</strong></p>
          </article>
        )}
      </MotionReveal>
    </section>
  );
}
