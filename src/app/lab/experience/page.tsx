import type { Metadata } from "next";
import Link from "next/link";
import { ExperienceJourneySection } from "@/components/portfolio/ExperienceJourneySection";
import { SmoothScrollProvider } from "@/components/portfolio/SmoothScrollProvider";
import { ExperienceConceptBoards } from "@/components/portfolio/lab/ExperienceConceptBoards";
import { LabMotionConfig } from "@/components/portfolio/lab/LabMotionConfig";
import { education, experience } from "@/data";
import "./experience-lab.css";

export const metadata: Metadata = {
  title: "Experience review · Nikhil Arethiya",
  robots: { index: false, follow: false },
};

// Review page for the Experience polish and concepts; deliberately not linked from the home page.
export default function ExperienceLabPage() {
  return (
    <SmoothScrollProvider>
      <LabMotionConfig>
        <main className="experience-lab">
          <header className="experience-lab-note">
            <p className="folio-kicker">Review page · not linked from the home page</p>
            <h1>Experience, polished</h1>
            <p>
              The section below is the polished variant of the current Experience story: same chapters,
              pin, scroll distance and fallbacks, with notebook materials and fuller pages. The three
              concepts for a bigger change follow it.
            </p>
            <nav className="experience-lab-links" aria-label="Review options">
              <Link href="/">← Back to the home page</Link>
              {/* Full reloads, so the site-wide motion choice is re-read from the URL. */}
              <a href="?motion=full">Motion: full</a>
              <a href="?motion=reduce">Motion: reduced</a>
              <a href="?motion=system">Motion: system</a>
            </nav>
          </header>
          <ExperienceJourneySection experience={experience} variant="polished" />
          <ExperienceConceptBoards experience={experience} education={education} />
        </main>
      </LabMotionConfig>
    </SmoothScrollProvider>
  );
}
