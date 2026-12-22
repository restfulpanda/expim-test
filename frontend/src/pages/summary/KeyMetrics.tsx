import { Card, Flex, Typography } from "antd";

import { METRIC_LABELS } from "@/shared/api/labels";

import { MetricAmount, type OpenBreakdown, type Slice } from "./MetricAmount";
import styles from "./summary.module.css";

const EQUATION = [
  ["", "revenue"],
  ["−", "cogs"],
  ["−", "expenses"],
] as const;

/** Прибыль и то, из чего она сложилась, — одной строкой-формулой. */
export function KeyMetrics({ slice, onOpen }: { slice: Slice; onOpen: OpenBreakdown }) {
  return (
    <Card variant="borderless">
      <div className={styles.keyMetrics}>
        <div>
          <Typography.Text type="secondary">{METRIC_LABELS.profit}</Typography.Text>
          <div className={styles.profit}>
            <MetricAmount metric="profit" slice={slice} onOpen={onOpen} />
          </div>
        </div>
        {EQUATION.map(([sign, metric]) => (
          <Flex key={metric} gap="small" align="end" className={styles.term}>
            <Typography.Text type="secondary" className={styles.sign}>
              {sign || "="}
            </Typography.Text>
            <div>
              <Typography.Text type="secondary">{METRIC_LABELS[metric]}</Typography.Text>
              <div className={styles.value}>
                <MetricAmount metric={metric} slice={slice} onOpen={onOpen} />
              </div>
            </div>
          </Flex>
        ))}
        <div className={styles.margin}>
          <Typography.Text type="secondary">{METRIC_LABELS.margin}</Typography.Text>
          <div className={styles.value}>
            <MetricAmount metric="margin" slice={slice} onOpen={onOpen} />
          </div>
        </div>
      </div>
    </Card>
  );
}
