import { RULES } from "./constants";
import { loanNeededForShortfall } from "./selectors";

export function clampMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value));
}

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value);
}

export function normalizeBankLoanAmount(amount: number): number {
  return loanNeededForShortfall(clampMoney(amount));
}

export function isBankLoanIncrement(amount: number): boolean {
  return amount >= 0 && amount % RULES.bankLoanIncrement === 0;
}

export function createId(prefix = "evt"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

