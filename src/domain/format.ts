import type { CurrencyCode, GameEvent } from "./types";

export function formatMoney(value: number, currency: CurrencyCode = "$"): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${currency}${Math.abs(rounded).toLocaleString("en-US")}`;
}

export function formatSignedMoney(value: number, currency: CurrencyCode = "$"): string {
  if (value === 0) return formatMoney(0, currency);
  return `${value > 0 ? "+" : "-"}${currency}${Math.abs(Math.round(value)).toLocaleString("en-US")}`;
}

export function formatPercent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "-";
  return `${Math.round(value * 1000) / 10}%`;
}

export function formatNumber(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "十分";
  return value.toLocaleString("ja-JP", { maximumFractionDigits: digits });
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("ja-JP", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function eventTitle(event: GameEvent): string {
  switch (event.type) {
    case "INIT_GAME":
      return "ゲーム開始";
    case "PAYCHECK":
      return "給料日";
    case "BUY_CF_ASSET":
      return "資産購入";
    case "BUY_PAPER_ASSET":
      return "株・投資信託・CD購入";
    case "SKIP_INVESTMENT":
      return "投資カードを見送り";
    case "SELL_CF_ASSET":
      return "資産売却";
    case "SELL_PAPER_ASSET":
      return "株・投資信託・CD売却";
    case "DOODADS":
      return "支払い";
    case "ADD_BANK_LOAN":
      return "銀行ローン借入";
    case "PAY_BANK_LOAN":
      return "銀行ローン返済";
    case "BABY":
      return "子ども";
    case "DOWNSIZED":
      return "リストラ";
    case "CHARITY":
      return "チャリティ";
    case "DECREMENT_CHARITY":
      return "Charityを1回減らす";
    case "DECREMENT_DOWNSIZED":
      return "リストラ休みを1回減らす";
    case "MANUAL_ADJUSTMENT":
      return "金額修正";
    case "ENTER_FAST_TRACK":
      return "ファストトラックへ";
    case "FAST_TRACK_CASHFLOW_DAY":
      return "Cashflow Day";
    case "BUY_FAST_TRACK_BUSINESS":
      return "ビジネス投資";
    case "BUY_DREAM":
      return "Dream購入";
    case "FAST_TRACK_PAYMENT":
      return "Fast Track支払い";
  }
}
