import React from "react";
import { cn } from "../../utils/cn";
import { PinDoodle, SketchUnderline, LinkOutDoodle, SketchEllipse } from "./doodles";

/* ---------------- sticky note ---------------- */

const STICKY_COLORS = {
  yellow: "var(--nb-st-y)",
  pink: "var(--nb-st-p)",
  mint: "var(--nb-st-m)",
  blue: "var(--nb-st-b)",
  orange: "var(--nb-st-o)",
} as const;

export type StickyColor = keyof typeof STICKY_COLORS;

export function StickyNote({
  color = "yellow",
  rotate = -2,
  attach = "pin",
  className,
  style,
  children,
}: {
  color?: StickyColor;
  rotate?: number;
  attach?: "pin" | "tape" | "none";
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn("nb-sticky", className)}
      style={
        {
          "--sc": STICKY_COLORS[color],
          "--rot": `${rotate}deg`,
          ...style,
        } as React.CSSProperties
      }
    >
      {attach === "pin" && (
        <PinDoodle className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2.5" size={27} />
      )}
      {attach === "tape" && <WashiTape color="rgba(226, 222, 214, 0.55)" className="top-0 left-1/2 -translate-x-1/2 -translate-y-3" rotate={-2} />}
      {children}
    </div>
  );
}

/* ---------------- washi tape ---------------- */

export function WashiTape({
  color = "rgba(240, 170, 185, 0.6)",
  rotate = -4,
  className,
  style,
}: {
  color?: string;
  rotate?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("nb-tape", className)}
      style={
        {
          "--tape-c": color,
          "--rot": `${rotate}deg`,
          ...style,
        } as React.CSSProperties
      }
    />
  );
}

/* ---------------- manual highlight ---------------- */

export function Hl({
  color = "y",
  children,
  className,
}: {
  color?: "y" | "g" | "p";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <mark className={cn("nb-hl", color === "g" && "nb-hl--g", color === "p" && "nb-hl--p", className)}>
      {children}
    </mark>
  );
}

/* ---------------- ink link ---------------- */

export function InkLink({
  href,
  children,
  className,
  external = true,
  ariaLabel,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  external?: boolean;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      className={cn("nb-inklink", className)}
      aria-label={ariaLabel}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {external && <LinkOutDoodle className="inline-block ml-1 -mt-0.5 opacity-70" />}
    </a>
  );
}

/* ---------------- section heading ---------------- */

export function SectionTitle({
  children,
  note,
  className,
}: {
  children: React.ReactNode;
  note?: string;
  className?: string;
}) {
  return (
    <div className={cn("nb-nosplit mb-[var(--nb-line)] flex flex-wrap items-baseline justify-between gap-x-3", className)}>
      <h2 className="nb-h2 relative">
        {children}
        <SketchUnderline className="absolute -bottom-[6px] left-0 h-[11px] w-[calc(100%_+_16px)] text-[var(--nb-ink-soft)]" />
      </h2>
      {note && (
        <span className="nb-marginnote" style={{ "--rot": "-1.5deg" } as React.CSSProperties}>
          {note}
        </span>
      )}
    </div>
  );
}

/* ---------------- margin note ---------------- */

export function MarginNote({
  children,
  rotate = -2,
  className,
}: {
  children: React.ReactNode;
  rotate?: number;
  className?: string;
}) {
  return (
    <span className={cn("nb-marginnote", className)} style={{ "--rot": `${rotate}deg` } as React.CSSProperties}>
      {children}
    </span>
  );
}

/* ---------------- circled stat ---------------- */

/** a big hand-circled number with its label, exactly one ruled line tall */
export function CircledStat({ value, label, className }: { value: string; label: string; className?: string }) {
  return (
    <p
      /* fixed one-line height: the big numeral's line box would otherwise
         run taller than the rule and push everything below it off-grid */
      className={cn("flex h-[var(--nb-line)] items-baseline gap-4 leading-[var(--nb-line)]", className)}
    >
      <span className="nb-hand relative inline-block px-2 text-[29px] font-bold leading-[var(--nb-line)]">
        <SketchEllipse className="absolute -left-2.5 top-0 -translate-y-2 h-[calc(100%_+_14px)] w-[calc(100%_+_20px)] text-[var(--nb-accent)]" />
        <span className="relative">{value}</span>
      </span>
      <span className="nb-t-body text-[var(--nb-ink-soft)]">{label}</span>
    </p>
  );
}
