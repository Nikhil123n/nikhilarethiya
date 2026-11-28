import { PushPin, type PushPinColor } from "./PushPin";
import { TiltCard } from "./TiltCard";

type ChecklistNoteProps = {
  title: string;
  titleId: string;
  items: readonly string[];
  listLabel: string;
  pinColor: PushPinColor;
  /** Wrapper classes; the wrapper holds the pin and positions the note. */
  className: string;
  cardClassName: string;
  baseRotate: string;
  Heading?: "h2" | "h4";
  /** An aside when the note sits inside another article, such as an Experience card. */
  as?: "article" | "aside";
};

// The pinned yellow checklist note: the hero's "Worth building." and Experience's key impact.
export function ChecklistNote({ title, titleId, items, listLabel, pinColor, className, cardClassName, baseRotate, Heading = "h2", as: Content = "article" }: ChecklistNoteProps) {
  return (
    <div className={className}>
      <PushPin color={pinColor} className="plan-note__pin" />
      <TiltCard className={cardClassName} surfaceClassName="certifications-card plan-note" baseRotate={baseRotate} pinned>
      <Content className="certifications-card__content plan-note__content" aria-labelledby={titleId}>
        <Heading id={titleId} className="certifications-title plan-note__title">
          {title}
        </Heading>
        <ul className="certifications-list plan-note__list" aria-label={listLabel}>
          {items.map((item) => (
            <li className="certification-item plan-note__item" key={item}>
              <span className="certification-check" aria-hidden="true" />
              <span className="certification-copy">{item}</span>
            </li>
          ))}
        </ul>
      </Content>
      </TiltCard>
    </div>
  );
}
