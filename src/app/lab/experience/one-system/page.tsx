import type { Metadata } from "next";
import Link from "next/link";
import { SmoothScrollProvider } from "@/components/portfolio/SmoothScrollProvider";
import { LabMotionConfig } from "@/components/portfolio/lab/LabMotionConfig";
import { OneSystemStory } from "@/components/portfolio/lab/OneSystemStory";
import { experience } from "@/data";
import "../experience-lab.css";
import "./one-system.css";

export const metadata: Metadata = {
  title: "One system, redrawn · Experience lab · Nikhil Arethiya",
  robots: { index: false, follow: false },
};

// Working build of Experience concept B, for review only; the home page is unchanged.
export default function OneSystemLabPage() {
  return (
    <SmoothScrollProvider>
      <LabMotionConfig>
        <main className="experience-lab one-system-lab">
          <header className="experience-lab-note">
            <p className="folio-kicker">Review page · concept B · not on the home page</p>
            <h1>One system, redrawn</h1>
            <p>
              A working build of the approved concept: each chapter inks its part of one drafting sheet and
              earlier work recedes to pencil. The home page keeps the current story until you sign this off.
            </p>
            <nav className="experience-lab-links" aria-label="Review options">
              <Link href="/lab/experience">← All three concepts</Link>
              {/* Full reloads, so the site-wide motion choice is re-read from the URL. */}
              <a href="?motion=full">Motion: full</a>
              <a href="?motion=reduce">Motion: reduced</a>
              <a href="?motion=system">Motion: system</a>
            </nav>
          </header>
          <OneSystemStory experience={experience} />
          <footer className="one-system-lab-end">
            <Link href="/lab/experience">← Back to the three concepts</Link>
          </footer>
        </main>
      </LabMotionConfig>
    </SmoothScrollProvider>
  );
}
