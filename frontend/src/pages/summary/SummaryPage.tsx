import { useQuery } from "@tanstack/react-query";
import { Typography } from "antd";

import { queries } from "@/shared/api/queries";
import { QueryState } from "@/shared/ui/QueryState";

export function SummaryPage() {
  const products = useQuery(queries.products());
  return (
    <>
      <Typography.Title level={2}>Сводка</Typography.Title>
      <QueryState query={products} isEmpty={(items) => !items.length} emptyText="Товаров нет">
        {(items) => <p>Товары в базе: {items.map((item) => item.name).join(", ")}</p>}
      </QueryState>
    </>
  );
}
