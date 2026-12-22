import { useQuery } from "@tanstack/react-query";

import { usePeriod } from "@/features/period";
import type { Schemas } from "@/shared/api/client";
import { queries } from "@/shared/api/queries";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";
import { PageBody, PageHead, Section } from "@/shared/ui/Page";
import { QueryState } from "@/shared/ui/QueryState";

import styles from "./StockPage.module.css";

type Product = Schemas["Stock"]["products"][number];

/** Партия как полка: закрашено то, что осталось от пришедшего. */
function Lot({ lot }: { lot: Product["lots"][number] }) {
  return (
    <li>
      <span>
        от <strong>{formatDate(lot.received_on)}</strong>
      </span>
      <span className={styles.shelf} aria-hidden>
        <i style={{ width: `${(lot.qty_left / lot.qty_received) * 100}%` }} />
      </span>
      <span>
        осталось <strong>{lot.qty_left}</strong> из {lot.qty_received} шт.
      </span>
      <span>по {formatMoney(lot.unit_cost)}</span>
      <strong className={styles.value}>{formatMoney(lot.value)}</strong>
    </li>
  );
}

export function StockPage() {
  const { period } = usePeriod();
  const stock = useQuery(queries.stock(period.to));
  return (
    <QueryState query={stock}>
      {({ as_of, value, qty, products }) => (
        <>
          <PageHead
            title={`В товаре ${formatMoney(value)}`}
            lead={`${qty} шт. на конец дня ${formatDate(as_of)}. Партии стоят в том порядке, в котором уйдут в продажу.`}
          />
          <PageBody>
            {products.map((product) => (
              <Section
                key={product.product_id}
                title={product.product_name}
                note={`${formatMoney(product.value)}, ${product.qty} шт.`}
              >
                {product.lots.length === 0 ? (
                  <p>На эту дату остатка нет.</p>
                ) : (
                  <ol className={styles.lots}>
                    {product.lots.map((lot) => (
                      <Lot key={lot.receipt_id} lot={lot} />
                    ))}
                  </ol>
                )}
              </Section>
            ))}
          </PageBody>
        </>
      )}
    </QueryState>
  );
}
