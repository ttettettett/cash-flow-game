import { describe, expect, it } from "vitest";
import { replayEvents, removeEvent, undoLastEvent } from "../reducer";
import { bankLoanPayment, monthlyCashFlow, totalExpenses, totalPassiveIncome } from "../selectors";
import type { GameEvent } from "../types";

const init: GameEvent = {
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
};

describe("reducer", () => {
  it("initializes game with monthly cash flow plus savings as cash", () => {
    const state = replayEvents([init]);
    expect(monthlyCashFlow(state)).toBe(2500);
    expect(state.cash).toBe(3500);
    expect(state.phase).toBe("ratRace");
  });

  it("derives setup totals from detailed profession card fields", () => {
    const state = replayEvents([
      {
        ...init,
        salary: 0,
        passiveIncomeBase: 0,
        baseExpenses: 0,
        savings: 0,
        perChildExpense: 0,
        professionCard: {
          income: {
            salary: 5000,
            interestDividends: 100,
            realEstateBusiness: 200
          },
          expenses: {
            taxes: 900,
            homeMortgagePayment: 700,
            schoolLoanPayment: 100,
            carLoanPayment: 300,
            creditCardPayment: 200,
            retailPayment: 50,
            otherExpenses: 750,
            perChildExpense: 400
          },
          assets: {
            savings: 1200,
            stocksFundsCds: 300,
            realEstateBusiness: 0
          },
          liabilities: {
            homeMortgage: 50000,
            schoolLoans: 5000,
            carLoans: 4000,
            creditCardDebt: 1000,
            retailDebt: 500
          }
        }
      }
    ]);

    expect(state.salary).toBe(5000);
    expect(state.passiveIncomeBase).toBe(300);
    expect(state.baseExpenses).toBe(3000);
    expect(state.savings).toBe(1200);
    expect(state.perChildExpense).toBe(400);
    expect(monthlyCashFlow(state)).toBe(2300);
    expect(state.cash).toBe(3500);
    expect(state.professionCard?.liabilities.homeMortgage).toBe(50000);
  });

  it("applies paycheck", () => {
    const state = replayEvents([init, { id: "pay", createdAt: "2026-01-01T00:01:00.000Z", type: "PAYCHECK" }]);
    expect(state.cash).toBe(6000);
  });

  it("buys cashflow asset and can use bank loan for shortfall", () => {
    const state = replayEvents([
      init,
      {
        id: "asset",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_CF_ASSET",
        bankLoanAmount: 1000,
        asset: {
          type: "cashflow",
          kind: "realEstate",
          name: "不動産1",
          downPayment: 4500,
          monthlyCashFlow: 300
        }
      }
    ]);
    expect(state.cash).toBe(0);
    expect(state.bankLoan).toBe(1000);
    expect(bankLoanPayment(state)).toBe(100);
    expect(totalPassiveIncome(state)).toBe(800);
    expect(monthlyCashFlow(state)).toBe(2700);
    expect(state.assets).toHaveLength(1);
  });

  it("buys paper assets and counts dividend as passive income", () => {
    const state = replayEvents([
      init,
      {
        id: "paper",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_PAPER_ASSET",
        asset: {
          type: "paper",
          kind: "stock",
          symbol: "OK4U",
          shares: 100,
          costPerShare: 10,
          monthlyDividend: 20
        }
      }
    ]);
    expect(state.cash).toBe(2500);
    expect(totalPassiveIncome(state)).toBe(520);
  });

  it("buys paper assets with a bank loan", () => {
    const state = replayEvents([
      init,
      {
        id: "paper",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_PAPER_ASSET",
        bankLoanAmount: 1000,
        asset: {
          type: "paper",
          kind: "cd",
          symbol: "CD",
          shares: 1,
          costPerShare: 4000,
          monthlyDividend: 0
        }
      }
    ]);
    expect(state.cash).toBe(500);
    expect(state.bankLoan).toBe(1000);
  });

  it("stores skipped investment without changing financial state", () => {
    const before = replayEvents([init]);
    const after = replayEvents([
      init,
      {
        id: "skip",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "SKIP_INVESTMENT",
        cardType: "cashflow",
        cardName: "見送りカード"
      }
    ]);
    expect(after.cash).toBe(before.cash);
    expect(after.assets).toHaveLength(0);
    expect(monthlyCashFlow(after)).toBe(monthlyCashFlow(before));
  });

  it("sells cashflow asset using sale price minus loan balance", () => {
    const state = replayEvents([
      init,
      {
        id: "asset",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_CF_ASSET",
        asset: {
          id: "a1",
          type: "cashflow",
          kind: "business",
          name: "ビジネス1",
          downPayment: 1000,
          monthlyCashFlow: 300,
          loanBalance: 5000
        }
      },
      {
        id: "sell",
        createdAt: "2026-01-01T00:02:00.000Z",
        type: "SELL_CF_ASSET",
        assetId: "a1",
        salePrice: 8000,
        loanBalance: 5000
      }
    ]);
    expect(state.cash).toBe(5500);
    expect(totalPassiveIncome(state)).toBe(500);
    expect(state.assets).toHaveLength(0);
  });

  it("sells the selected asset without market eligibility data", () => {
    const state = replayEvents([
      init,
      {
        id: "asset",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_CF_ASSET",
        asset: {
          id: "a1",
          type: "cashflow",
          kind: "realEstate",
          name: "不動産1",
          downPayment: 1000,
          monthlyCashFlow: 160,
          loanBalance: 60000
        }
      },
      {
        id: "sell",
        createdAt: "2026-01-01T00:02:00.000Z",
        type: "SELL_CF_ASSET",
        assetId: "a1",
        salePrice: 70000,
        loanBalance: 60000
      }
    ]);

    expect(state.cash).toBe(12500);
    expect(totalPassiveIncome(state)).toBe(500);
  });

  it("sells paper assets and prorates dividend", () => {
    const state = replayEvents([
      init,
      {
        id: "paper",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_PAPER_ASSET",
        asset: {
          id: "p1",
          type: "paper",
          kind: "stock",
          symbol: "OK4U",
          shares: 100,
          costPerShare: 10,
          monthlyDividend: 40
        }
      },
      {
        id: "sell",
        createdAt: "2026-01-01T00:02:00.000Z",
        type: "SELL_PAPER_ASSET",
        assetId: "p1",
        salePricePerShare: 20,
        shares: 50
      }
    ]);
    expect(state.cash).toBe(3500);
    expect(totalPassiveIncome(state)).toBe(520);
    expect(state.assets[0]).toMatchObject({ shares: 50, monthlyDividend: 20 });
  });

  it("applies doodads and bank loans", () => {
    const state = replayEvents([
      init,
      { id: "doodads", createdAt: "2026-01-01T00:01:00.000Z", type: "DOODADS", amount: 4000, bankLoanAmount: 1000 }
    ]);
    expect(state.cash).toBe(500);
    expect(state.bankLoan).toBe(1000);
  });

  it("adds and pays bank loan", () => {
    const state = replayEvents([
      init,
      { id: "loan", createdAt: "2026-01-01T00:01:00.000Z", type: "ADD_BANK_LOAN", amount: 2000 },
      { id: "pay", createdAt: "2026-01-01T00:02:00.000Z", type: "PAY_BANK_LOAN", amount: 1000 }
    ]);
    expect(state.cash).toBe(4500);
    expect(state.bankLoan).toBe(1000);
    expect(bankLoanPayment(state)).toBe(100);
    expect(monthlyCashFlow(state)).toBe(2400);
  });

  it("limits baby to three children", () => {
    const state = replayEvents([
      init,
      { id: "b1", createdAt: "2026-01-01T00:01:00.000Z", type: "BABY" },
      { id: "b2", createdAt: "2026-01-01T00:02:00.000Z", type: "BABY" },
      { id: "b3", createdAt: "2026-01-01T00:03:00.000Z", type: "BABY" },
      { id: "b4", createdAt: "2026-01-01T00:04:00.000Z", type: "BABY" }
    ]);
    expect(state.childCount).toBe(3);
    expect(totalExpenses(state)).toBe(4200);
    expect(monthlyCashFlow(state)).toBe(1300);
  });

  it("applies downsized and cancels charity", () => {
    const state = replayEvents([
      init,
      { id: "charity", createdAt: "2026-01-01T00:01:00.000Z", type: "CHARITY" },
      { id: "downsized", createdAt: "2026-01-01T00:02:00.000Z", type: "DOWNSIZED" }
    ]);
    expect(state.cash).toBe(3500 - 550 - 3000);
    expect(state.downsizedTurnsRemaining).toBe(2);
    expect(state.charityTurnsRemaining).toBe(0);
  });

  it("charges downsized using pre-loan expenses when emergency loan is used", () => {
    const state = replayEvents([
      {
        ...init,
        savings: 0
      },
      { id: "downsized", createdAt: "2026-01-01T00:02:00.000Z", type: "DOWNSIZED", bankLoanAmount: 1000 }
    ]);
    expect(state.cash).toBe(500);
    expect(state.bankLoan).toBe(1000);
  });

  it("applies charity as total income donation", () => {
    const state = replayEvents([init, { id: "charity", createdAt: "2026-01-01T00:01:00.000Z", type: "CHARITY" }]);
    expect(state.cash).toBe(2950);
    expect(state.charityTurnsRemaining).toBe(3);
  });

  it("enters and plays fast track", () => {
    const state = replayEvents([
      init,
      {
        id: "asset",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_CF_ASSET",
        asset: {
          type: "cashflow",
          kind: "business",
          name: "ビジネス1",
          downPayment: 0,
          monthlyCashFlow: 3500
        }
      },
      { id: "enter", createdAt: "2026-01-01T00:02:00.000Z", type: "ENTER_FAST_TRACK" },
      { id: "day", createdAt: "2026-01-01T00:03:00.000Z", type: "FAST_TRACK_CASHFLOW_DAY" },
      { id: "biz", createdAt: "2026-01-01T00:04:00.000Z", type: "BUY_FAST_TRACK_BUSINESS", downPayment: 1000, incomeIncrease: 50000 }
    ]);
    expect(state.phase).toBe("fastTrack");
    expect(state.fastTrack?.cashflowDayIncome).toBe(450000);
    expect(state.fastTrack?.cashflowDayGoal).toBe(450000);
    expect(state.fastTrack?.won).toBe(true);
  });

  it("does not allow bank loans in fast track", () => {
    const state = replayEvents([
      init,
      {
        id: "asset",
        createdAt: "2026-01-01T00:01:00.000Z",
        type: "BUY_CF_ASSET",
        asset: {
          type: "cashflow",
          kind: "business",
          name: "ビジネス1",
          downPayment: 0,
          monthlyCashFlow: 3500
        }
      },
      { id: "enter", createdAt: "2026-01-01T00:02:00.000Z", type: "ENTER_FAST_TRACK" },
      { id: "loan", createdAt: "2026-01-01T00:03:00.000Z", type: "ADD_BANK_LOAN", amount: 1000 }
    ]);
    expect(state.phase).toBe("fastTrack");
    expect(state.bankLoan).toBe(0);
  });

  it("does not enter fast track before escape condition is met", () => {
    const state = replayEvents([init, { id: "enter", createdAt: "2026-01-01T00:02:00.000Z", type: "ENTER_FAST_TRACK" }]);
    expect(state.phase).toBe("ratRace");
    expect(state.fastTrack).toBeUndefined();
  });

  it("normalizes manual adjustment values that are rule constrained", () => {
    const state = replayEvents([
      init,
      {
        id: "manual",
        createdAt: "2026-01-01T00:02:00.000Z",
        type: "MANUAL_ADJUSTMENT",
        bankLoan: 1500,
        childCount: 99
      }
    ]);
    expect(state.bankLoan).toBe(2000);
    expect(state.childCount).toBe(3);
  });

  it("undoes and removes events by replaying", () => {
    const events: GameEvent[] = [
      init,
      { id: "pay", createdAt: "2026-01-01T00:01:00.000Z", type: "PAYCHECK" },
      { id: "doodads", createdAt: "2026-01-01T00:02:00.000Z", type: "DOODADS", amount: 1000 }
    ];
    expect(replayEvents(events).cash).toBe(5000);
    expect(replayEvents(undoLastEvent(events)).cash).toBe(6000);
    expect(replayEvents(removeEvent(events, "pay")).cash).toBe(2500);
  });
});
