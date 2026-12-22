import { Table, type TableColumnsType } from "antd";

import { METRIC_LABELS } from "@/shared/api/labels";

import { MetricAmount, type OpenBreakdown, ProfitTag, type Slice } from "./MetricAmount";

export type MatrixRow = Slice & { product: string; marketplace: string };

const METRICS = ["revenue", "cogs", "expenses", "profit", "margin"] as const;

type Props = { rows: MatrixRow[]; total: Slice; onOpen: OpenBreakdown };

export function ProductMarketplaceTable({ rows, total, onOpen }: Props) {
  const columns: TableColumnsType<MatrixRow> = [
    { title: "Товар", dataIndex: "product" },
    { title: "Площадка", dataIndex: "marketplace" },
    { title: "Шт.", key: "units", align: "right", render: (_, row) => row.metrics.units },
    ...METRICS.map((metric) => ({
      title: METRIC_LABELS[metric],
      key: metric,
      align: "right" as const,
      render: (_: unknown, row: MatrixRow) =>
        metric === "profit" ? (
          <ProfitTag slice={row} onOpen={onOpen} />
        ) : (
          <MetricAmount metric={metric} slice={row} onOpen={onOpen} />
        ),
    })),
  ];
  return (
      <Table<MatrixRow>
        size="small"
        rowKey="scope"
        pagination={false}
        scroll={{ x: "max-content" }}
        dataSource={rows}
        columns={columns}
        summary={() => (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0} colSpan={2}>
              <strong>Итого</strong>
            </Table.Summary.Cell>
            <Table.Summary.Cell index={2} align="right">
              {total.metrics.units}
            </Table.Summary.Cell>
            {METRICS.map((metric, index) => (
              <Table.Summary.Cell key={metric} index={index + 3} align="right">
                {metric === "profit" ? (
                  <ProfitTag slice={total} onOpen={onOpen} />
                ) : (
                  <MetricAmount metric={metric} slice={total} onOpen={onOpen} />
                )}
              </Table.Summary.Cell>
            ))}
          </Table.Summary.Row>
        )}
      />
  );
}
