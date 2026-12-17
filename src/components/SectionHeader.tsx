import type { ReactNode } from "react";

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  sub?: string;
  action?: ReactNode;
};

export function SectionHeader({ eyebrow, title, sub, action }: SectionHeaderProps) {
  return (
    <div className="section-header flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-6">
      <div className="max-w-2xl">
        {eyebrow && <p className="section-label mb-3">{eyebrow}</p>}
        <h2 className="font-display text-2xl sm:text-3xl tracking-tight text-balance whitespace-pre-line">
          {title}
        </h2>
        {sub && <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
