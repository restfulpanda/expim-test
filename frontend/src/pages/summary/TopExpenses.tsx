import type { BreakdownMetric } from "@/features/sales";
import { METRIC_LABELS } from "@/shared/api/labels";

import { MetricAmount, type OpenBreakdown, type Slice } from "./MetricAmount";
import styles from "./summary.module.css";

type Line = { label: string; metric: Exclude<BreakdownMetric, "margin">; slice: Slice };
type Props = { total: Slice; places: Slice[]; onOpen: OpenBreakdown };

/** Полоса сравнивает строку с самой большой в своей группе. */
function Ranking({ title, lines, onOpen }: { title: string; lines: Line[]; onOpen: OpenBreakdown }) {
  const amount = ({ slice, metric }: Line) => slice.metrics[metric];
  const sorted = lines.toSorted((a, b) => amount(b) - amount(a));
  const top = sorted[0] ? amount(sorted[0]) : 0;
  return (
    <div>
      <h3>{title}</h3>
      <ol className={styles.ranking}>
        {sorted.map((line) => (
          <li key={line.label}>
            <span>{line.label}</span>
            <MetricAmount metric={line.metric} slice={line.slice} onOpen={onOpen} />
            <i aria-hidden data-part={line.metric} style={{ width: `${top ? (amount(line) / top) * 100 : 0}%` }} />
          </li>
        ))}
      </ol>
    </div>
  );
}

export function TopExpenses({ total, places, onOpen }: Props) {
  const kinds = (["commission", "logistics", "ads"] as const).map((metric) => ({
    label: METRIC_LABELS[metric],
    metric,
    slice: total,
  }));
  const pairs = places.map((slice) => ({ label: slice.scope, metric: "expenses" as const, slice }));
  return (
    <div className={styles.columns}>
      <Ranking title="По видам" lines={kinds} onOpen={onOpen} />
      <Ranking title="По товарам на площадках" lines={pairs} onOpen={onOpen} />
    </div>
  );
}
