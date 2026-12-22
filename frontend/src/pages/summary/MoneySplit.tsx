import { Tooltip } from "antd";

import { formatMetric } from "@/features/sales";
import type { Schemas } from "@/shared/api/client";
import { METRIC_LABELS } from "@/shared/api/labels";

import { MetricAmount, type OpenBreakdown, type Slice } from "./MetricAmount";
import styles from "./summary.module.css";

export const COSTS = ["cogs", "commission", "logistics", "ads"] as const;
const PARTS = [...COSTS, "profit"] as const;

/** Длина ленты: выручка, а при убытке — все затраты, потому что они больше выручки. */
export const splitLength = ({ revenue, cogs, expenses }: Schemas["Metrics"]) => Math.max(revenue, cogs + expenses);

type SplitProps = { slice: Slice; longest?: number; size?: "large" | "small"; onOpen: OpenBreakdown };

/** Куда ушла выручка. `longest` ставит несколько лент в один масштаб. */
export function MoneySplit({ slice, longest, size, onOpen }: SplitProps) {
  const { metrics } = slice;
  const length = splitLength(metrics);
  const scale = longest ?? length;
  if (!length || !scale) return <div className={styles.split} data-size={size} />;
  return (
    <div className={styles.split} data-size={size}>
      {PARTS.filter((part) => metrics[part] > 0).map((part) => {
        const text = `${METRIC_LABELS[part]}: ${formatMetric(metrics, part)}`;
        return (
          <Tooltip key={part} title={text}>
            <button
              type="button"
              aria-label={`${text}, ${slice.scope}. Показать расчёт`}
              className={styles.part}
              data-part={part}
              style={{ width: `${(metrics[part] / scale) * 100}%` }}
              onClick={() => onOpen({ ...slice, metric: part })}
            />
          </Tooltip>
        );
      })}
      {metrics.profit < 0 && (
        <i className={styles.revenueEnd} title="Здесь закончилась выручка" style={{ left: `${(metrics.revenue / scale) * 100}%` }} />
      )}
    </div>
  );
}

type LegendProps = { slice: Slice; onOpen: OpenBreakdown };

/** Подписи к ленте: выручка, затраты по порядку сегментов и общая сумма расходов. */
export function SplitLegend({ slice, onOpen }: LegendProps) {
  return (
    <dl className={styles.legend}>
      {(["revenue", ...COSTS, "expenses"] as const).map((metric) => (
        <div key={metric} data-part={metric}>
          <dt>{metric === "expenses" ? "Все расходы" : METRIC_LABELS[metric]}</dt>
          <dd>
            <MetricAmount metric={metric} slice={slice} onOpen={onOpen} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
