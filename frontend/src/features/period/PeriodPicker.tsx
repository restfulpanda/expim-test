import { Button, DatePicker, Flex } from "antd";
import dayjs from "dayjs";

import { usePeriod } from "./usePeriod";

const toDay = (value?: string) => (value ? dayjs(value) : null);

export function PeriodPicker() {
  const { period, setPeriod } = usePeriod();
  const isAllTime = !period.from && !period.to;
  return (
    <Flex gap="small">
      <DatePicker.RangePicker
        aria-label="Период"
        format="DD.MM.YYYY"
        allowClear={false}
        placeholder={["Начало", "Конец"]}
        value={[toDay(period.from), toDay(period.to)]}
        onChange={(range) =>
          setPeriod({
            from: range?.[0]?.format("YYYY-MM-DD"),
            to: range?.[1]?.format("YYYY-MM-DD"),
          })
        }
      />
      <Button aria-pressed={isAllTime} disabled={isAllTime} onClick={() => setPeriod({})}>
        Всё время
      </Button>
    </Flex>
  );
}
