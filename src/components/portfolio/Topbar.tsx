import { GitHubMark, LinkedInMark, MailMark } from "./icons";
import { MotionToggle } from "./MotionToggle";
import type { SiteConfig } from "@/data";

type TopbarProps = {
  site: SiteConfig;
  /** Lab proposal: no Motion switch; the site follows the OS reduce-motion setting. */
  lab?: boolean;
};

export function Topbar({ site, lab = false }: TopbarProps) {
  return (
    <header className="topbar">
      {lab ? null : <MotionToggle />}
      <div className="top-socials" aria-label="Contact and social links">
        {site.githubUrl ? <a href={site.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub">
          <GitHubMark />
        </a> : null}
        {site.linkedinUrl ? <a href={site.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn">
          <LinkedInMark />
        </a> : null}
        {site.contactEmail ? <a href={`mailto:${site.contactEmail}`} aria-label="Email">
          <MailMark />
        </a> : null}
      </div>
    </header>
  );
}
