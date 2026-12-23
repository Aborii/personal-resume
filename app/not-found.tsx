import type { Metadata } from "next";
import { InkLink, SectionTitle } from "./components/notebook/primitives";
import { PaperPlaneDoodle, SketchEllipse } from "./components/notebook/doodles";
import resumeData from "../data/resumeData.json";

export const metadata: Metadata = {
  title: `Page not found · ${resumeData.personalInfo.name}`,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="nb-scene flex items-center justify-center px-4 py-10">
      {/* above the desk vignette */}
      <div className="relative z-[2] h-[calc(var(--nb-line)*12)] w-full max-w-[560px] rounded-[4px_14px_14px_4px] shadow-[0_30px_60px_-20px_var(--nb-shadow),0_12px_24px_-12px_rgba(0,0,0,0.35)]">
        <div className="nb-sheet nb-sheet--right">
          <div className="nb-sheet-inner">
            <SectionTitle note="a missing page ↓">Torn out</SectionTitle>

            <p className="flex h-[var(--nb-line)] items-baseline gap-4 leading-[var(--nb-line)]">
              <span className="nb-hand relative inline-block px-2 text-[29px] font-bold leading-[var(--nb-line)]">
                <SketchEllipse className="absolute -left-2.5 top-0 -translate-y-2 h-[calc(100%_+_14px)] w-[calc(100%_+_20px)] text-[var(--nb-accent)]" />
                <span className="relative">404</span>
              </span>
              <span className="nb-t-body text-[var(--nb-ink-soft)]">page not found</span>
            </p>

            <p className="nb-t-lg mt-[var(--nb-line)]">
              This page isn&apos;t in the notebook. It may have been torn out, or the link has a typo.
            </p>

            <p className="nb-t-lg mt-[var(--nb-line)]">
              <InkLink href="/" external={false}>
                ← Back to the notebook
              </InkLink>
            </p>
          </div>
          <PaperPlaneDoodle
            className="pointer-events-none absolute bottom-6 right-6 z-[6] h-auto w-[88px] text-[var(--nb-ink-soft)]"
            size={110}
          />
        </div>
      </div>
    </main>
  );
}
