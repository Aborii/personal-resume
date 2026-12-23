import { NotebookText } from "../NotebookText";
import { CircledStat, SectionTitle } from "../primitives";
import { cn } from "../../../utils/cn";

type Stat = { value: string; label: string };

export default function SummaryPage({ summary, stats, now }: { summary: string; stats: Stat[]; now: string }) {
  return (
    <>
      <SectionTitle note="the elevator pitch ↓">About me</SectionTitle>

      <p className="nb-t-lg">
        <NotebookText>{summary}</NotebookText>
      </p>

      <div className="mt-[var(--nb-line)]">
        {stats.map((stat, i) => (
          <CircledStat
            key={stat.value}
            value={stat.value}
            label={stat.label}
            className={cn("nb-nosplit", i > 0 && "mt-[var(--nb-line)]")}
          />
        ))}
      </div>

      <p className="mt-[var(--nb-line)]">
        <NotebookText>{now}</NotebookText> The rest of this notebook is the long version.
      </p>
    </>
  );
}
