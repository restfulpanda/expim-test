import { Card, Table } from "antd";

import { MetricAmount, type OpenBreakdown, type Slice } from "./MetricAmount";

/** Порядок строк, по убыванию прибыли, задаёт сервер. */
export function ProductProfit({ slices, onOpen }: { slices: Slice[]; onOpen: OpenBreakdown }) {
  return (
    <Card variant="borderless" title="Какие товары приносят прибыль">
      <Table<Slice>
        size="small"
        rowKey="scope"
        pagination={false}
        dataSource={slices}
        columns={[
          { title: "Товар", dataIndex: "scope" },
          {
            title: "Прибыль",
            key: "profit",
            align: "right",
            render: (_, slice) => <MetricAmount metric="profit" slice={slice} onOpen={onOpen} />,
          },
          {
            title: "Маржа",
            key: "margin",
            align: "right",
            render: (_, slice) => <MetricAmount metric="margin" slice={slice} onOpen={onOpen} />,
          },
        ]}
      />
    </Card>
  );
}
