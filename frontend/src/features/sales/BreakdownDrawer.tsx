import { useQuery } from "@tanstack/react-query";
import { Drawer, Flex, Typography } from "antd";

import { METRIC_LABELS } from "@/shared/api/labels";
import { queries } from "@/shared/api/queries";
import { QueryState } from "@/shared/ui/QueryState";

import { BREAKDOWN_COLUMNS, type BreakdownTarget, explain } from "./breakdown";
import { SalesTable } from "./SalesTable";

function Formula({ target }: { target: BreakdownTarget }) {
  const { terms, note, result } = explain(target);
  return (
    <Flex wrap align="end" gap="small">
      {terms.map(({ sign, label, value }) => (
        <Flex key={label} gap="small" align="end">
          {sign && <Typography.Text type="secondary">{sign}</Typography.Text>}
          <Flex vertical>
            <Typography.Text type="secondary">{label}</Typography.Text>
            <Typography.Text>{value}</Typography.Text>
          </Flex>
        </Flex>
      ))}
      {terms.length ? (
        <Typography.Text type="secondary">=</Typography.Text>
      ) : (
        <Typography.Text type="secondary">{note}:</Typography.Text>
      )}
      <Typography.Text strong>{result}</Typography.Text>
    </Flex>
  );
}

function Breakdown({ target }: { target: BreakdownTarget }) {
  const sales = useQuery(queries.sales(target.filter));
  return (
    <Flex vertical gap="large">
      <Formula target={target} />
      <QueryState query={sales} isEmpty={(items) => !items.length} emptyText="За этот период продаж нет">
        {(items) => (
          <div>
            <Typography.Paragraph type="secondary">
              Продажи, из которых сложена сумма. Нажмите на строку, чтобы увидеть партии.
            </Typography.Paragraph>
            <SalesTable sales={items} columns={BREAKDOWN_COLUMNS[target.metric]} />
          </div>
        )}
      </QueryState>
    </Flex>
  );
}

type Props = { target: BreakdownTarget | null; onClose: () => void };

export function BreakdownDrawer({ target, onClose }: Props) {
  return (
    <Drawer
      open={target !== null}
      onClose={onClose}
      size="min(920px, 100vw)"
      title={target && `${METRIC_LABELS[target.metric]}: ${target.scope}`}
    >
      {target && <Breakdown target={target} />}
    </Drawer>
  );
}
