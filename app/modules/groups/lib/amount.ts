import type { Refusal } from "./types";

/** An Amount: a whole number of paise. ₹1,250.50 is 125050 (ADR 0001). */
export type Paise = number;

/** The Amount typed, or a refusal with a reason the UI can show. */
export type ParsedAmount = { ok: true; amount: Paise } | Refusal;

// An optional minus sign before or after an optional ₹, rupee digits with
// optional commas, and an optional decimal part.
const TYPED_RUPEES = /^(-?)₹?\s*(-?)(\d+(?:,\d+)*)(?:\.(\d+))?$/;

/**
 * Parse typed rupees (`₹1,250.50`, `1250.5`, `1250`) into paise.
 * Works on the digits only: no floating-point arithmetic.
 */
export function parseAmount(typed: string): ParsedAmount {
  const text = typed.trim();
  if (text === "") return { ok: false, reason: "Enter an Amount." };
  const match = TYPED_RUPEES.exec(text);
  if (!match) {
    return {
      ok: false,
      reason: "An Amount must be a number of rupees, such as ₹1,250.50.",
    };
  }
  const [, signBefore, signAfter, rupees, decimals = ""] = match;
  if (decimals.length > 2) {
    return {
      ok: false,
      reason: "An Amount has at most two decimal places.",
    };
  }
  const amount = Number(rupees.replaceAll(",", "") + decimals.padEnd(2, "0"));
  if (signBefore + signAfter !== "" || amount === 0) {
    return { ok: false, reason: "An Amount must be more than zero." };
  }
  if (!Number.isSafeInteger(amount)) {
    return { ok: false, reason: "That Amount is too large." };
  }
  return { ok: true, amount };
}

/** Show paise as rupees with Indian digit grouping: 12500050 → ₹1,25,000.50. */
export function formatAmount(amount: Paise): string {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError(
      `An Amount is a whole number of paise, not ${amount}.`
    );
  }
  const digits = String(Math.abs(amount)).padStart(3, "0");
  const sign = amount < 0 ? "-" : "";
  return `${sign}₹${groupIndian(digits.slice(0, -2))}.${digits.slice(-2)}`;
}

/** 10000000 → 1,00,00,000: the last three digits, then pairs. */
function groupIndian(rupees: string): string {
  const lastThree = rupees.slice(-3);
  const rest = rupees.slice(0, -3);
  if (rest === "") return lastThree;
  return `${rest.replace(/\B(?=(\d{2})+$)/g, ",")},${lastThree}`;
}

/** Paise as rupees the way they are typed, without ₹ or commas: 125050 → 1250.50. */
export function formatTypedAmount(amount: Paise): string {
  return formatAmount(amount).replace("₹", "").replaceAll(",", "");
}
