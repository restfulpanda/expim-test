import { Table, type TableColumnsType, Tag } from "antd";

import type { Schemas } from "@/shared/api/client";
import { MARKETPLACE_LABELS, METRIC_LABELS, type MetricName } from "@/shared/api/labels";
import { formatDate, formatMargin } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

import { SaleLots } from "./SaleLots";

type Sale = Schemas["Sale"];
export type SaleColumn = Exclude<MetricName, "units"> | "unit_price";

function valueColumn(name: SaleColumn): TableColumnsType<Sale>[number] {
  if (name === "unit_price") {
    return { key: name, title: "Цена", align: "right", render: (_, sale) => formatMoney(sale.unit_price) };
  }
  if (name === "margin") {
    return { key: name, title: METRIC_LABELS.margin, align: "right", render: (_, sale) => formatMargin(sale.metrics.margin) };
  }
  return { key: name, title: METRIC_LABELS[name], align: "right", render: (_, sale) => formatMoney(sale.metrics[name]) };
}

type Props = { sales: Sale[]; columns: SaleColumn[] };

/** Строка раскрывается в партии FIFO щелчком в любом месте или кнопкой в первой колонке. */
export function SalesTable({ sales, columns }: Props) {
  return (
    <Table<Sale>
      size="small"
      rowKey="id"
      dataSource={sales}
      scroll={{ x: "max-content" }}
      pagination={{ pageSize: 50, hideOnSinglePage: true, showSizeChanger: false }}
      expandable={{ expandRowByClick: true, expandedRowRender: (sale) => <SaleLots sale={sale} /> }}
      onRow={() => ({ style: { cursor: "pointer" } })}
      columns={[
        { title: "Дата", key: "sold_on", render: (_, sale) => formatDate(sale.sold_on) },
        {
          title: "Товар",
          key: "product",
          render: (_, sale) => (
            <>
              {sale.product_name} {sale.corrected && <Tag color="gold">исправлена площадкой</Tag>}
            </>
          ),
        },
        { title: "Площадка", key: "marketplace", render: (_, sale) => MARKETPLACE_LABELS[sale.marketplace] },
        { title: "Шт.", key: "units", align: "right", render: (_, sale) => sale.metrics.units },
        ...columns.map(valueColumn),
      ]}
    />
  );
}
