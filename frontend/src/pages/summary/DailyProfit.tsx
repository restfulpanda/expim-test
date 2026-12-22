import { Card, Tooltip } from "antd";

import type { Schemas } from "@/shared/api/client";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

import styles from "./DailyProfit.module.css";

/** Больше стольких дней — подписи не помещаются, остаются редкие даты и подсказки. */
const MAX_LABELS = 10;

type Props = { days: Schemas["Summary"]["by_day"]; onOpenDay: (date: string) => void };

/** Столбец прибыли на каждый день с продажами; убыток идёт вниз от нулевой линии. */
export function DailyProfit({ days, onOpenDay }: Props) {
  const top = Math.max(0, ...days.map((day) => day.profit));
  const bottom = Math.min(0, ...days.map((day) => day.profit));
  const range = top - bottom || 1;
  const percent = (kopecks: number) => `${(kopecks / range) * 100}%`;
  const dense = days.length > MAX_LABELS;
  const step = Math.ceil(days.length / MAX_LABELS);

  return (
    <Card variant="borderless" title="Прибыль по дням с продажами">
      <ol className={styles.chart}>
        {days.map(({ date, revenue, profit }, index) => {
          const text = `${formatDate(date)}: прибыль ${formatMoney(profit)}, выручка ${formatMoney(revenue)}`;
          return (
            <li key={date} className={styles.day}>
              <Tooltip title={text}>
                <button
                  type="button"
                  aria-label={`${text}. Показать расчёт`}
                  className={styles.plot}
                  onClick={() => onOpenDay(date)}
                >
                  <div className={styles.zero} style={{ bottom: percent(-bottom) }} />
                  <div
                    className={profit < 0 ? styles.loss : styles.gain}
                    style={{ bottom: percent(Math.min(profit, 0) - bottom), height: percent(Math.abs(profit)) }}
                  >
                    {!dense && <span className={styles.value}>{formatMoney(profit)}</span>}
                  </div>
                </button>
              </Tooltip>
              <span className={styles.date} aria-hidden>
                {index % step === 0 ? formatDate(date).slice(0, 5) : "\u00a0"}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
