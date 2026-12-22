import { describe, expect, it } from "vitest";

import { formatMoney, parseRubles } from "./money";

describe("formatMoney", () => {
  it.each([
    [161000, "1 610 ₽"],
    [161050, "1 610,50 ₽"],
    [5, "0,05 ₽"],
    [0, "0 ₽"],
    [-25000, "−250 ₽"],
  ])("%i копеек", (kopecks, expected) => {
    expect(formatMoney(kopecks).replace(/\s/g, " ")).toBe(expected);
  });
});

describe("parseRubles", () => {
  it.each([
    ["1500", 150000],
    ["1 500", 150000],
    ["1\u00a0500,5", 150050],
    ["1\u202f234\u202f567,89", 123456789],
    [" 19.99 ", 1999],
    ["0", 0],
    ["0,07", 7],
    ["1,15", 115],
    ["10 000 000", 1_000_000_000],
  ])("«%s»", (input, expected) => {
    expect(parseRubles(input)).toBe(expected);
  });

  it.each(["", " ", "-1", "1,234", "1,2,3", "1.500,00", "1 50", "5,", ",5", "1e3", "abc", "10000000,01"])(
    "«%s» — ошибка",
    (input) => {
      expect(() => parseRubles(input)).toThrow();
    },
  );

  it("соблюдает минимум", () => {
    expect(() => parseRubles("0", 1)).toThrow("Не меньше");
    expect(parseRubles("0,01", 1)).toBe(1);
  });
});
