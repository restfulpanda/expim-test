import { MetricAmount, type OpenBreakdown, ProfitTag, type Slice } from "./MetricAmount";
import { MoneySplit, splitLength } from "./MoneySplit";
import styles from "./summary.module.css";

/** Порядок строк, по убыванию прибыли, задаёт сервер. */
export function Products({ slices, onOpen }: { slices: Slice[]; onOpen: OpenBreakdown }) {
  const longest = Math.max(...slices.map((slice) => splitLength(slice.metrics)));
  return (
    <ul className={styles.products}>
      {slices.map((slice) => (
        <li key={slice.scope}>
          <h3>{slice.scope}</h3>
          <MoneySplit slice={slice} longest={longest} size="small" onOpen={onOpen} />
          <ProfitTag slice={slice} onOpen={onOpen} />
          <span className={styles.soft}>
            маржа <MetricAmount metric="margin" slice={slice} onOpen={onOpen} />
          </span>
        </li>
      ))}
    </ul>
  );
}
