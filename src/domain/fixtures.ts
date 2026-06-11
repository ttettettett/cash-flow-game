import type { GameEvent } from "./types";

export const sampleInitEvent: GameEvent = {
  id: "sample_init",
  createdAt: "2026-01-01T00:00:00.000Z",
  type: "INIT_GAME",
  playerName: "サンプル",
  profession: "整備士",
  salary: 3200,
  passiveIncomeBase: 0,
  baseExpenses: 2200,
  savings: 700,
  perChildExpense: 300,
  currencySymbol: "$"
};

export const sampleEvents: GameEvent[] = [
  sampleInitEvent,
  {
    id: "sample_asset",
    createdAt: "2026-01-01T00:01:00.000Z",
    type: "BUY_CF_ASSET",
    asset: {
      type: "cashflow",
      kind: "realEstate",
      name: "不動産1",
      downPayment: 500,
      monthlyCashFlow: 160,
      loanBalance: 45000
    }
  }
];

