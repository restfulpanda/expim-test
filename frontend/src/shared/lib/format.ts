import dayjs from "dayjs";

/** Все даты API — `YYYY-MM-DD` без времени и часового пояса. */
export const formatDate = (day: string) => dayjs(day).format("DD.MM.YYYY");

/** Доля → «23,33 %»; `null` значит, что выручки не было. */
export function formatMargin(margin: number | null): string {
  if (margin === null) return "—";
  return margin
    .toLocaleString("ru-RU", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .replace("-", "−");
}

/** Сервер принимает операции не позже сегодняшней даты по Москве. */
export const todayInMoscow = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Moscow" }).format(new Date());
