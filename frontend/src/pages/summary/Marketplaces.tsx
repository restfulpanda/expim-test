import { MetricAmount, type OpenBreakdown, ProfitTag, type Slice } from "./MetricAmount";
import { MoneySplit, SplitLegend, splitLength } from "./MoneySplit";
import styles from "./summary.module.css";

/** Экономика площадок: ленты в одном масштабе, поэтому видны и размер, и то, что осталось. */
export function Marketplaces({ slices, onOpen }: { slices: Slice[]; onOpen: OpenBreakdown }) {
  const longest = Math.max(...slices.map((slice) => splitLength(slice.metrics)));
  return (
    <div className={styles.places}>
      {slices.map((slice) => (
        <article key={slice.scope} className={styles.place}>
          <header>
            <h3>{slice.scope}</h3>
            <ProfitTag slice={slice} onOpen={onOpen} />
            <span>
              маржа <MetricAmount metric="margin" slice={slice} onOpen={onOpen} />
            </span>
            <span>продано {slice.metrics.units} шт.</span>
          </header>
          <MoneySplit slice={slice} longest={longest} onOpen={onOpen} />
          <SplitLegend slice={slice} onOpen={onOpen} />
        </article>
      ))}
    </div>
  );
}
