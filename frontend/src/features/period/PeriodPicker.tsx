import { DatePicker } from "antd";
import dayjs from "dayjs";

import { usePeriod } from "./usePeriod";

const toDay = (value?: string) => (value ? dayjs(value) : null);

export function PeriodPicker() {
  const { period, setPeriod } = usePeriod();
  return (
    <DatePicker.RangePicker
      aria-label="Период"
      format="DD.MM.YYYY"
      placeholder={["Всё время", ""]}
      value={[toDay(period.from), toDay(period.to)]}
      onChange={(range) =>
        setPeriod({
          from: range?.[0]?.format("YYYY-MM-DD"),
          to: range?.[1]?.format("YYYY-MM-DD"),
        })
      }
    />
  );
}
