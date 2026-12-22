import { Flex, Tag, Typography } from "antd";

import { type BreakdownMetric, type BreakdownTarget, formatMetric } from "@/features/sales";
import { METRIC_LABELS } from "@/shared/api/labels";
import { AmountButton } from "@/shared/ui/AmountButton";

/** Срез отчёта: чьи это показатели и какими отборами получить его продажи. */
export type Slice = Omit<BreakdownTarget, "metric">;
export type OpenBreakdown = (target: BreakdownTarget) => void;

type Props = { metric: BreakdownMetric; slice: Slice; onOpen: OpenBreakdown };

/** Показатель среза с расшифровкой. Убыток отличается знаком, цветом и словом. */
export function MetricAmount({ metric, slice, onOpen }: Props) {
  const amount = (
    <AmountButton label={`${METRIC_LABELS[metric]}, ${slice.scope}`} onClick={() => onOpen({ ...slice, metric })}>
      {formatMetric(slice.metrics, metric)}
    </AmountButton>
  );
  if (metric !== "profit") return amount;
  const { profit } = slice.metrics;
  const loss = profit < 0;
  return (
    <Flex component="span" wrap align="center" gap="small" style={{ display: "inline-flex" }}>
      {loss && <Tag color="error">убыток</Tag>}
      <Typography.Text strong type={loss ? "danger" : profit > 0 ? "success" : undefined} style={{ fontSize: "inherit" }}>
        {amount}
      </Typography.Text>
    </Flex>
  );
}
