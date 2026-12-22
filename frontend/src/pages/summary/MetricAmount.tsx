import { type BreakdownMetric, type BreakdownTarget, formatMetric } from "@/features/sales";
import { METRIC_LABELS } from "@/shared/api/labels";
import { AmountButton } from "@/shared/ui/AmountButton";

import styles from "./summary.module.css";

/** Срез отчёта: чьи это показатели и какими отборами получить его продажи. */
export type Slice = Omit<BreakdownTarget, "metric">;
export type OpenBreakdown = (target: BreakdownTarget) => void;

type Props = { metric: BreakdownMetric; slice: Slice; onOpen: OpenBreakdown };

/** Показатель среза с расшифровкой. */
export function MetricAmount({ metric, slice, onOpen }: Props) {
  return (
    <AmountButton label={`${METRIC_LABELS[metric]}, ${slice.scope}`} onClick={() => onOpen({ ...slice, metric })}>
      {formatMetric(slice.metrics, metric)}
    </AmountButton>
  );
}

/** Прибыль на жёлтом ценнике. Убыток отличается цветом, знаком и словом. */
export function ProfitTag({ slice, onOpen }: Omit<Props, "metric">) {
  const loss = slice.metrics.profit < 0;
  return (
    <span className={loss ? styles.lossTag : styles.profitTag}>
      {loss && "убыток "}
      <MetricAmount metric="profit" slice={slice} onOpen={onOpen} />
    </span>
  );
}
