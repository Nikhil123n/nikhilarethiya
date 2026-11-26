"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import type {
  Certification,
  EducationEntry,
  ExperienceEntry,
  NavItem,
  Project,
  SceneMeta,
  SiteConfig,
  SkillGroup,
} from "@/data";
import { AboutSection } from "./AboutSection";
import { ContactSection } from "./ContactSection";
import { EducationSection } from "./EducationSection";
import { ExperienceJourneySection } from "./ExperienceJourneySection";
import { HeroSection } from "./HeroSection";
import { NotebookRail } from "./NotebookRail";
import { ProjectsSection } from "./ProjectsSection";
import { ReactiveAvatar } from "./ReactiveAvatar";
import { SceneProgress } from "./SceneProgress";
import { ToolkitSection } from "./ToolkitSection";
import { Topbar } from "./Topbar";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type PortfolioShellProps = {
  navItems: NavItem[];
  scenes: SceneMeta[];
  site: SiteConfig;
  projects: Project[];
  skills: SkillGroup[];
  certifications: Certification[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  /** Lab proposal: National Informatics Centre uses the shared Experience card. */
  unifiedNicCard?: boolean;
};

export function PortfolioShell({
  navItems,
  scenes,
  site,
  projects,
  skills,
  certifications,
  education,
  experience,
  unifiedNicCard,
}: PortfolioShellProps) {
  const reduceMotion = usePrefersReducedMotion();
  const [activeSceneId, setActiveSceneId] = useState(scenes[0]?.id ?? "home");
  const activeScene = scenes.find((scene) => scene.id === activeSceneId) ?? scenes[0];
  const activeTarget = activeScene?.navTarget ?? "home";

  useEffect(() => {
    const elements = scenes
      .map((scene) => document.getElementById(scene.id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (!elements.length) return;
    let activeId = elements[0].id;
    let frame = 0;

    function chooseCurrentScene() {
      const referenceY = Math.min(window.innerHeight * 0.38, 320);
      let current = elements[0];
      let closestDistance = Number.POSITIVE_INFINITY;

      elements.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= referenceY && rect.bottom > referenceY) {
          current = section;
          closestDistance = 0;
          return;
        }
        if (closestDistance !== 0) {
          const distance = Math.min(Math.abs(rect.top - referenceY), Math.abs(rect.bottom - referenceY));
          if (distance < closestDistance) {
            closestDistance = distance;
            current = section;
          }
        }
      });

      if (current.id !== activeId) {
        activeId = current.id;
        setActiveSceneId(current.id);
      }
    }

    function schedule() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        chooseCurrentScene();
      });
    }

    const observer = new IntersectionObserver(schedule, {
      threshold: [0, 0.18, 0.38, 0.62, 1],
    });

    elements.forEach((element) => observer.observe(element));
    chooseCurrentScene();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [scenes]);

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
      <div className="portfolio-shell" data-active-scene={activeSceneId}>
        <a className="skip-link" href="#content" tabIndex={0}>Skip to content</a>
        <NotebookRail items={navItems} activeTarget={activeTarget} />
        <Topbar site={site} />
        <SceneProgress />
        {activeScene ? <ReactiveAvatar scene={activeScene} /> : null}
        <main id="content" tabIndex={-1}>
          <HeroSection site={site} />
          <AboutSection />
          <ToolkitSection skills={skills} certifications={certifications} projects={projects} />
          <ProjectsSection projects={projects} site={site} />
          <ExperienceJourneySection experience={experience} unifiedNicCard={unifiedNicCard} />
          <EducationSection education={education} />
          <ContactSection site={site} />
        </main>
        <footer className="site-footer">
          <span className="footer-copy">&copy; {new Date().getFullYear()} {site.displayName}. All rights reserved.</span>
          <span className="footer-note">Made with care. Always a work in progress.</span>
        </footer>
      </div>
    </MotionConfig>
  );
}
