"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { assets, type EducationEntry } from "@/data";
import { MotionReveal } from "./MotionReveal";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

type EducationSectionProps = {
  education: EducationEntry[];
};

export function EducationSection({ education }: EducationSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const entered = useInView(sectionRef, { once: true, amount: 0.2 });
  const reduceMotion = usePrefersReducedMotion();

  return (
    <section ref={sectionRef} id="education" className="scene section education-section education-premium" aria-labelledby="education-title">
      <MotionReveal className="chapter-heading" rotate={false}>
        <p className="folio-kicker">05 / Foundations</p>
        <h2 id="education-title" className="folio-title">Education</h2>
        <p className="folio-intro">The fundamentals behind the things I build.</p>
      </MotionReveal>
      <div className="education-spread">
        <div className="education-records" aria-label="Education history">
          {education.map((entry, index) => (
            <MotionReveal key={entry.school} delay={index * 0.06} rotate={false}>
              <article className="education-record">
                <div className="education-record-topline">
                  <span className="education-record-number">Study notes / 0{index + 1}
                    <svg className="education-record-mark" viewBox="0 0 120 12" fill="none" aria-hidden="true"><motion.path d="M2 7C29 3 70 4 117 6M9 10C40 7 78 9 102 9" pathLength={1} initial={false} animate={{ pathLength: reduceMotion || entered ? 1 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : index * 0.15 }} /></svg>
                  </span>
                  <span className="education-date">{entry.date}</span>
                </div>
                <div className="education-record-body">
                  <Image src={entry.icon} alt="" width={92} height={92} sizes="80px" aria-hidden="true" />
                  <div className="education-record-copy">
                    <h3>{entry.degree}</h3>
                    <p className="education-school">{entry.school}</p>
                    {entry.gpa ? <p className="education-gpa"><span>GPA</span> <strong>{entry.gpa}</strong></p> : null}
                    {entry.coursework ? <p className="education-coursework"><span>Coursework</span>{entry.coursework}</p> : null}
                  </div>
                </div>
              </article>
            </MotionReveal>
          ))}
        </div>
        <MotionReveal className="education-margin" delay={0.12} rotate={false}>
          <Image className="education-books" src={assets.doodles.educationBooks} alt="" width={360} height={360} sizes="(max-width: 800px) 200px, 280px" aria-hidden="true" />
          <p>Learn the fundamentals.<br />Then put them to work.</p>
          <svg className="education-margin-arrow" viewBox="0 0 130 72" fill="none" aria-hidden="true"><path d="M119 10C97 59 40 72 14 43M14 43L16 62M14 43L34 45" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </MotionReveal>
      </div>
    </section>
  );
}
