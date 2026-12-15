import type {
  Expense,
  Group,
  Groups,
  Member,
  Settlement,
  Share,
  SplitMethod,
} from "~/modules/groups";

/** Thrown when saved data does not have the expected shape. */
export class WrongShape extends Error {}

function fail(): never {
  throw new WrongShape();
}

/**
 * The value under `key`, or `undefined` when `value` is not an object or has
 * no such key. Never throws, even on `null`.
 */
export function field(value: unknown, key: string): unknown {
  return Object(value)[key];
}

function text(value: unknown): string {
  return typeof value === "string" ? value : fail();
}

function time(value: unknown): number {
  return Number.isFinite(value) ? (value as number) : fail();
}

/** An Amount: a whole, positive number of paise (ADR 0001). */
function amount(value: unknown): number {
  return Number.isSafeInteger(value) && (value as number) > 0
    ? (value as number)
    : fail();
}

/** The saved version: a whole number from 1 up. */
export function versionIn(value: unknown): number {
  const version = field(value, "version");
  return Number.isSafeInteger(version) && (version as number) >= 1
    ? (version as number)
    : fail();
}

function list<T>(value: unknown, item: (each: unknown) => T): T[] {
  return Array.isArray(value) ? value.map(item) : fail();
}

function member(value: unknown): Member {
  return { id: text(field(value, "id")), name: text(field(value, "name")) };
}

function share(value: unknown): Share {
  return {
    memberId: text(field(value, "memberId")),
    amount: amount(field(value, "amount")),
  };
}

/** Equal: the chosen Members. Exact: each Member's Share in paise. */
function splitMethod(value: unknown): SplitMethod {
  switch (field(value, "kind")) {
    case "equal":
      return {
        kind: "equal",
        memberIds: list(field(value, "memberIds"), text),
      };
    case "exact":
      return { kind: "exact", shares: list(field(value, "shares"), share) };
    default:
      return fail();
  }
}

function expense(value: unknown): Expense {
  return {
    id: text(field(value, "id")),
    description: text(field(value, "description")),
    amount: amount(field(value, "amount")),
    payerId: text(field(value, "payerId")),
    splitMethod: splitMethod(field(value, "splitMethod")),
    createdAt: time(field(value, "createdAt")),
  };
}

function settlement(value: unknown): Settlement {
  return {
    id: text(field(value, "id")),
    fromMemberId: text(field(value, "fromMemberId")),
    toMemberId: text(field(value, "toMemberId")),
    amount: amount(field(value, "amount")),
    createdAt: time(field(value, "createdAt")),
  };
}

function group(value: unknown): Group {
  return {
    id: text(field(value, "id")),
    name: text(field(value, "name")),
    createdAt: time(field(value, "createdAt")),
    members: list(field(value, "members"), member),
    expenses: list(field(value, "expenses"), expense),
    settlements: list(field(value, "settlements"), settlement),
  };
}

/**
 * The Groups in saved data of the current version. Only the fields a Group
 * has are kept; anything missing or of the wrong type throws WrongShape.
 */
export function groupsIn(value: unknown): Groups {
  return list(field(value, "groups"), group);
}
