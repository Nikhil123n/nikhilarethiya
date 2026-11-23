import { GitHubMark, LinkedInMark, MailMark } from "./icons";
import { MotionToggle } from "./MotionToggle";
import type { SiteConfig } from "@/data";

type TopbarProps = {
  site: SiteConfig;
};

export function Topbar({ site }: TopbarProps) {
  return (
    <header className="topbar">
      <MotionToggle />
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
