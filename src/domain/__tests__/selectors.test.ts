import { describe, expect, it } from "vitest";
import {
  annualRoi,
  bankLoanPayment,
  childExpenses,
  escapeAchieved,
  escapeRemaining,
  loanNeededForShortfall,
  monthlyCashFlow,
  totalExpenses,
  totalPassiveIncome
} from "../selectors";
import { replayEvents } from "../reducer";
import type { GameEvent } from "../types";

const events: GameEvent[] = [
  {
    id: "init",
    createdAt: "2026-01-01T00:00:00.000Z",
    type: "INIT_GAME",
    playerName: "A",
    profession: "Engineer",
    salary: 5000,
    passiveIncomeBase: 500,
    baseExpenses: 3000,
    savings: 1000,
    perChildExpense: 400
  },
  {
    id: "asset",
    createdAt: "2026-01-01T00:01:00.000Z",
    type: "BUY_CF_ASSET",
    asset: {
      type: "cashflow",
      kind: "realEstate",
      name: "不動産1",
      downPayment: 1000,
      monthlyCashFlow: 700
    }
  },
  {
    id: "paper",
    createdAt: "2026-01-01T00:02:00.000Z",
    type: "BUY_PAPER_ASSET",
    asset: {
      type: "paper",
      kind: "stock",
      symbol: "OK4U",
      shares: 10,
      costPerShare: 20,
      monthlyDividend: 50
    }
  },
  {
    id: "loan",
    createdAt: "2026-01-01T00:03:00.000Z",
    type: "ADD_BANK_LOAN",
    amount: 2000
  },
  {
    id: "baby",
    createdAt: "2026-01-01T00:04:00.000Z",
    type: "BABY"
  }
];

describe("selectors", () => {
  const state = replayEvents(events);

  it("calculates passive income", () => {
    expect(totalPassiveIncome(state)).toBe(1250);
  });

  it("calculates expenses, loan payment, and child expenses", () => {
    expect(bankLoanPayment(state)).toBe(200);
    expect(childExpenses(state)).toBe(400);
    expect(totalExpenses(state)).toBe(3600);
  });

  it("calculates monthly cash flow", () => {
    expect(monthlyCashFlow(state)).toBe(2650);
  });

  it("requires passive income to be strictly greater than expenses", () => {
    expect(escapeAchieved(state)).toBe(false);
    expect(escapeRemaining(state)).toBe(2351);
  });

  it("does not escape when passive income equals expenses", () => {
    const equalState = replayEvents([
      {
        id: "init_equal",
        createdAt: "2026-01-01T00:00:00.000Z",
        type: "INIT_GAME",
        playerName: "A",
        profession: "Equal",
        salary: 0,
        passiveIncomeBase: 3000,
        baseExpenses: 3000,
        savings: 0,
        perChildExpense: 0
      }
    ]);
    expect(escapeAchieved(equalState)).toBe(false);
    expect(escapeRemaining(equalState)).toBe(1);
  });

  it("calculates roi and loan shortfall", () => {
    expect(annualRoi(200, 1000)).toBe(2.4);
    expect(annualRoi(200, 0)).toBeNull();
    expect(loanNeededForShortfall(1)).toBe(1000);
    expect(loanNeededForShortfall(2100)).toBe(3000);
  });
});
