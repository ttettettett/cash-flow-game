import { SCHEMA_VERSION, STORAGE_KEY } from "./constants";
import { replayEvents } from "./reducer";
import type { GameEvent, StoredData } from "./types";

export function createStoredData(events: GameEvent[]): StoredData {
  return {
    schemaVersion: SCHEMA_VERSION,
    events,
    snapshot: replayEvents(events),
    updatedAt: new Date().toISOString()
  };
}

export function migrateStoredData(data: unknown): StoredData {
  if (!data || typeof data !== "object") {
    throw new Error("保存データの形式が正しくありません。");
  }
  const value = data as Partial<StoredData>;
  if (!Array.isArray(value.events)) {
    throw new Error("イベント履歴が見つかりません。");
  }
  const events = validateEvents(value.events);
  return {
    schemaVersion: value.schemaVersion || SCHEMA_VERSION,
    events,
    snapshot: value.snapshot,
    updatedAt: value.updatedAt || new Date().toISOString()
  };
}

function validateEvents(events: unknown[]): GameEvent[] {
  return events.map((event, index) => {
    if (!isRecord(event) || typeof event.id !== "string" || typeof event.createdAt !== "string" || typeof event.type !== "string") {
      throw new Error(`イベント${index + 1}の形式が正しくありません。`);
    }
    if (!isKnownEvent(event)) {
      throw new Error(`イベント${index + 1}の内容が正しくありません。`);
    }
    return event;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function hasAmount(event: Record<string, unknown>): boolean {
  return isNumber(event.amount);
}

function isAssetRecord(value: unknown): value is Record<string, unknown> {
  return isRecord(value) && typeof value.type === "string";
}

function isKnownEvent(event: Record<string, unknown>): event is GameEvent {
  switch (event.type) {
    case "INIT_GAME":
      return (
        typeof event.playerName === "string" &&
        typeof event.profession === "string" &&
        isNumber(event.salary) &&
        isNumber(event.passiveIncomeBase) &&
        isNumber(event.baseExpenses) &&
        isNumber(event.savings) &&
        isNumber(event.perChildExpense)
      );
    case "PAYCHECK":
    case "BABY":
    case "DECREMENT_CHARITY":
    case "DECREMENT_DOWNSIZED":
    case "ENTER_FAST_TRACK":
    case "FAST_TRACK_CASHFLOW_DAY":
      return true;
    case "BUY_CF_ASSET":
      return (
        isAssetRecord(event.asset) &&
        event.asset.type === "cashflow" &&
        typeof event.asset.kind === "string" &&
        typeof event.asset.name === "string" &&
        isNumber(event.asset.downPayment) &&
        isNumber(event.asset.monthlyCashFlow)
      );
    case "BUY_PAPER_ASSET":
      return (
        isAssetRecord(event.asset) &&
        event.asset.type === "paper" &&
        typeof event.asset.kind === "string" &&
        typeof event.asset.symbol === "string" &&
        isNumber(event.asset.shares) &&
        isNumber(event.asset.costPerShare) &&
        isNumber(event.asset.monthlyDividend)
      );
    case "SKIP_INVESTMENT":
      return typeof event.cardType === "string";
    case "SELL_CF_ASSET":
      return typeof event.assetId === "string" && isNumber(event.salePrice);
    case "SELL_PAPER_ASSET":
      return typeof event.assetId === "string" && isNumber(event.salePricePerShare) && isNumber(event.shares);
    case "DOODADS":
    case "ADD_BANK_LOAN":
    case "PAY_BANK_LOAN":
    case "FAST_TRACK_PAYMENT":
      return hasAmount(event);
    case "DOWNSIZED":
    case "CHARITY":
      return true;
    case "MANUAL_ADJUSTMENT":
      return true;
    case "BUY_FAST_TRACK_BUSINESS":
      return isNumber(event.downPayment) && isNumber(event.incomeIncrease);
    case "BUY_DREAM":
      return isNumber(event.price);
    default:
      return false;
  }
}

export function loadStoredData(): StoredData | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  return migrateStoredData(JSON.parse(raw));
}

export function saveStoredData(events: GameEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(createStoredData(events)));
}

export function clearStoredData(): void {
  localStorage.removeItem(STORAGE_KEY);
}
