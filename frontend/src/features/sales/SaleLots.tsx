import { Typography } from "antd";

import type { Schemas } from "@/shared/api/client";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

import styles from "./SaleLots.module.css";

/** «1 × 800 ₽ от 01.12.2026 + 1 × 1 000 ₽ от 03.12.2026 = 1 800 ₽» */
export function SaleLots({ sale }: { sale: Schemas["Sale"] }) {
  return (
    <Typography.Text className={styles.lots}>
      <Typography.Text type="secondary">Партии по FIFO: </Typography.Text>
      {sale.allocations.map((lot, index) => (
        <span key={lot.receipt_id}>
          {index > 0 && " + "}
          {lot.qty} × {formatMoney(lot.unit_cost)}{" "}
          <Typography.Text type="secondary">от {formatDate(lot.received_on)}</Typography.Text>
        </span>
      ))}
      {" = "}
      <Typography.Text strong>{formatMoney(sale.metrics.cogs)}</Typography.Text>
    </Typography.Text>
  );
}
