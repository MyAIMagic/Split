import { describe, expect, it } from "vitest";
import { formatAmount, parseAmount } from "../index";

describe("parseAmount", () => {
  it.each([
    ["₹1,250.50", 125050],
    ["1,250.50", 125050],
    ["1250.5", 125050],
    ["1250", 125000],
    ["₹ 1250", 125000],
    ["  ₹99.50  ", 9950],
    ["0.01", 1],
    ["0.10", 10],
    ["1,25,000.50", 12500050],
    ["0.07", 7],
    ["90071992547409.91", 9007199254740991],
  ])("reads %j as %i paise", (typed, amount) => {
    expect(parseAmount(typed)).toEqual({ ok: true, amount });
  });

  it.each(["", "   "])("refuses %j: nothing was typed", (typed) => {
    expect(parseAmount(typed)).toEqual({
      ok: false,
      reason: "Enter an Amount.",
    });
  });

  it.each(["12.345", "0.001", "1,250.505"])(
    "refuses %j: more than two decimal places",
    (typed) => {
      expect(parseAmount(typed)).toEqual({
        ok: false,
        reason: "An Amount has at most two decimal places.",
      });
    }
  );

  it.each(["0", "0.00", "0.0", "₹0", "-5", "-₹5", "₹-5", "--5", "-0"])(
    "refuses %j: not more than zero",
    (typed) => {
      expect(parseAmount(typed)).toEqual({
        ok: false,
        reason: "An Amount must be more than zero.",
      });
    }
  );

  it.each([
    "abc",
    "12abc",
    "abc12",
    "1250.",
    ".50",
    ",1250",
    "1250,",
    "1,,250",
    "1.2.3",
    "₹",
    "₹₹5",
    "5₹",
    "1 250",
    "+5",
    "1e3",
    "Infinity",
    "0x10",
  ])("refuses %j: not a number", (typed) => {
    expect(parseAmount(typed)).toEqual({
      ok: false,
      reason: "An Amount must be a number of rupees, such as ₹1,250.50.",
    });
  });

  it("refuses an Amount too large to count exactly in paise", () => {
    expect(parseAmount("90071992547409.92")).toEqual({
      ok: false,
      reason: "That Amount is too large.",
    });
  });
});

describe("formatAmount", () => {
  it.each([
    [0, "₹0.00"],
    [5, "₹0.05"],
    [50, "₹0.50"],
    [100, "₹1.00"],
    [125050, "₹1,250.50"],
    [99900, "₹999.00"],
    [100000, "₹1,000.00"],
    [1000000, "₹10,000.00"],
    [12500050, "₹1,25,000.50"],
    [100000000, "₹10,00,000.00"],
    [1000000000, "₹1,00,00,000.00"],
    [123456789012, "₹1,23,45,67,890.12"],
    [-20000, "-₹200.00"],
    [-12500050, "-₹1,25,000.50"],
  ])("shows %i paise as %s", (amount, shown) => {
    expect(formatAmount(amount)).toBe(shown);
  });

  it.each([1.5, 0.1, -0.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53])(
    "refuses to show %d: not a whole number of paise it can count exactly",
    (amount) => {
      expect(() => formatAmount(amount)).toThrow(
        "An Amount is a whole number of paise"
      );
    }
  );

  it("shows the largest Amount it can count exactly", () => {
    expect(formatAmount(Number.MAX_SAFE_INTEGER)).toBe(
      "₹9,00,71,99,25,47,409.91"
    );
  });

  it("reads back what it shows", () => {
    for (const amount of [1, 99, 100, 125050, 12500050, 1000000000]) {
      expect(parseAmount(formatAmount(amount))).toEqual({ ok: true, amount });
    }
  });
});
