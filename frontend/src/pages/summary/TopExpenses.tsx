import { Card, Flex, Progress, Typography } from "antd";

import type { BreakdownMetric } from "@/features/sales";
import { METRIC_LABELS } from "@/shared/api/labels";

import { MetricAmount, type OpenBreakdown, type Slice } from "./MetricAmount";

type Line = { label: string; metric: Exclude<BreakdownMetric, "margin">; slice: Slice };

/** Полоса сравнивает строку с самой большой в своей группе. */
function Lines({ lines, onOpen }: { lines: Line[]; onOpen: OpenBreakdown }) {
  const sorted = lines.toSorted((a, b) => b.slice.metrics[b.metric] - a.slice.metrics[a.metric]);
  const top = sorted[0] ? sorted[0].slice.metrics[sorted[0].metric] : 0;
  return sorted.map(({ label, metric, slice }) => (
    <div key={label}>
      <Flex justify="space-between" align="center">
        <Typography.Text>{label}</Typography.Text>
        <MetricAmount metric={metric} slice={slice} onOpen={onOpen} />
      </Flex>
      <Progress
        aria-hidden
        percent={top ? (slice.metrics[metric] / top) * 100 : 0}
        showInfo={false}
        size="small"
        status="normal"
        style={{ display: "block", lineHeight: 1 }}
      />
    </div>
  ));
}

type Props = { total: Slice; marketplaces: Slice[]; onOpen: OpenBreakdown };

export function TopExpenses({ total, marketplaces, onOpen }: Props) {
  const kinds = (["commission", "logistics", "ads"] as const).map((metric) => ({
    label: METRIC_LABELS[metric],
    metric,
    slice: total,
  }));
  const places = marketplaces.map((slice) => ({ label: slice.scope, metric: "expenses" as const, slice }));
  return (
    <Card variant="borderless" title="Где самые высокие расходы">
      <Flex gap="large">
        <Flex vertical flex={1} gap="small">
          <Typography.Text type="secondary">По видам</Typography.Text>
          <Lines lines={kinds} onOpen={onOpen} />
        </Flex>
        <Flex vertical flex={1} gap="small">
          <Typography.Text type="secondary">По площадкам</Typography.Text>
          <Lines lines={places} onOpen={onOpen} />
        </Flex>
      </Flex>
    </Card>
  );
}
