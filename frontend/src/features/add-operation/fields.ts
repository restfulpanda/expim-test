import type { FormInstance, FormRule } from "antd";
import dayjs, { type Dayjs } from "dayjs";

import { todayInMoscow } from "@/shared/lib/format";
import { parseRubles } from "@/shared/lib/money";

const MAX_QTY = 1_000_000;

export const required = (message: string): FormRule => ({ required: true, message });

/** Пустое поле тоже ошибка: нулевой расход вводится явно. */
export const moneyRule = (minKopecks = 0): FormRule => ({
  validator: async (_, value: string | undefined) => void parseRubles(value ?? "", minKopecks),
});

export const qtyRule: FormRule = {
  validator: async (_, value: string | undefined) => {
    const text = value?.trim() ?? "";
    if (!/^\d+$/.test(text) || Number(text) < 1) throw new Error("Введите целое число от 1");
    if (Number(text) > MAX_QTY) throw new Error("Не больше 1 000 000 шт.");
  },
};

export const isFuture = (day: Dayjs) => day.isAfter(dayjs(todayInMoscow()), "day");

/** Поля формы называются как в API, поэтому `fields` из ответа ложатся на них напрямую. */
export function showFieldErrors(form: FormInstance, fields: Record<string, string>) {
  form.setFields(Object.entries(fields).map(([name, error]) => ({ name, errors: [error] })));
}
