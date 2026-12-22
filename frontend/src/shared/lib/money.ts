const MAX_KOPECKS = 1_000_000_000;

/** Копейки → «1 610 ₽» или «1 610,50 ₽»: копейки видны, только если они есть. */
export function formatMoney(kopecks: number): string {
  const digits = kopecks % 100 === 0 ? 0 : 2;
  const text = (Math.abs(kopecks) / 100).toLocaleString("ru-RU", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${kopecks < 0 ? "−" : ""}${text}\u00a0₽`;
}

/** Ввод в рублях → целые копейки без дробной арифметики. Непонятный ввод — ошибка с текстом для поля. */
export function parseRubles(input: string, minKopecks = 0): number {
  const match = /^(\d+|\d{1,3}(?:\s\d{3})+)(?:[.,](\d+))?$/.exec(input.trim());
  if (!match) throw new Error("Введите сумму в рублях, например 1\u00a0500,50");
  const [, rubles = "", fraction = ""] = match;
  if (fraction.length > 2) throw new Error("Не больше двух знаков после запятой");
  const kopecks = Number(rubles.replace(/\s/g, "") + fraction.padEnd(2, "0"));
  if (kopecks > MAX_KOPECKS) throw new Error(`Не больше ${formatMoney(MAX_KOPECKS)}`);
  if (kopecks < minKopecks) throw new Error(`Не меньше ${formatMoney(minKopecks)}`);
  return kopecks;
}
