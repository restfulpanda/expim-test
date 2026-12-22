import { Alert } from "antd";
import { Link, useLocation } from "react-router-dom";

import type { Schemas } from "@/shared/api/client";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

import styles from "./summary.module.css";

/** Деньги в остатках и сверка: закупки разошлись на проданное и лежащее на складе. */
export function StockMoney({ summary }: { summary: Schemas["Summary"] }) {
  const { search } = useLocation();
  const { stock, reconciliation: check } = summary;
  const day = formatDate(summary.period.to);
  return (
    <div className={styles.columns}>
      <p className={styles.stock}>
        <Link to={{ pathname: "/stock", search }}>
          <strong>{formatMoney(stock.value)}</strong>
        </Link>
        <span>
          в товаре на {day}, {stock.qty} шт. Нажмите на сумму, чтобы увидеть партии.
        </span>
      </p>
      <div>
        <div className={styles.split} aria-hidden>
          {check.purchases > 0 && (
            <>
              <i className={styles.part} data-part="cogs" style={{ width: `${(check.cogs / check.purchases) * 100}%` }} />
              <i className={styles.part} data-part="stock" style={{ width: `${(check.stock / check.purchases) * 100}%` }} />
            </>
          )}
        </div>
        <p>
          С начала учёта закуплено на {formatMoney(check.purchases)}: продано на {formatMoney(check.cogs)}, осталось на{" "}
          {formatMoney(check.stock)}.
        </p>
        <Alert
          showIcon
          type={check.ok ? "success" : "error"}
          title={check.ok ? "Сверка сошлась" : `Сверка не сошлась на ${formatMoney(check.difference)}`}
        />
      </div>
    </div>
  );
}
