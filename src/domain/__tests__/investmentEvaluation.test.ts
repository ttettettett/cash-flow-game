import { describe, expect, it } from "vitest";
import { evaluateCashFlowInvestment, evaluatePaperInvestment } from "../investmentEvaluation";
import { replayEvents } from "../reducer";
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

describe("investment evaluation", () => {
  it("labels a strong cash scenario", () => {
    const state = replayEvents([{ ...init, savings: 5000 }]);
    const evaluation = evaluateCashFlowInvestment(state, {
      downPayment: 1000,
      monthlyCashFlow: 500,
      bankLoanAmount: 0
    });

    expect(evaluation.cashScenario.label).toBe("現金なら有力");
    expect(evaluation.cashScenario.canBuyWithCash).toBe(true);
  });

  it("labels a cash shortage scenario", () => {
    const state = replayEvents([init]);
    const evaluation = evaluateCashFlowInvestment(state, {
      downPayment: 4000,
      monthlyCashFlow: 300,
      bankLoanAmount: 0
    });

    expect(evaluation.cashScenario.canBuyWithCash).toBe(false);
    expect(evaluation.cashScenario.label).toBe("現金不足");
  });

  it("labels a positive loan scenario", () => {
    const state = replayEvents([init]);
    const evaluation = evaluateCashFlowInvestment(state, {
      downPayment: 5000,
      monthlyCashFlow: 800,
      bankLoanAmount: 5000
    });

    expect(evaluation.loanScenario?.bankLoanAmount).toBe(5000);
    expect(evaluation.loanScenario?.label).toBe("借りても有力");
  });

  it("labels a negative loan scenario", () => {
    const state = replayEvents([init]);
    const evaluation = evaluateCashFlowInvestment(state, {
      downPayment: 5000,
      monthlyCashFlow: 100,
      bankLoanAmount: 5000
    });

    expect(evaluation.loanScenario?.label).toBe("見送り候補");
    expect(evaluation.loanScenario?.reasons).toContain("借りると毎月の手残りが減ります");
  });

  it("can compare a loan even when cash is enough", () => {
    const state = replayEvents([{ ...init, savings: 5000 }]);
    const evaluation = evaluateCashFlowInvestment(state, {
      downPayment: 1000,
      monthlyCashFlow: 100,
      bankLoanAmount: 1000
    });

    expect(state.cash).toBeGreaterThanOrEqual(1000);
    expect(evaluation.loanScenario?.bankLoanAmount).toBe(1000);
  });

  it("labels paper without dividend as cashout", () => {
    const state = replayEvents([init]);
    const evaluation = evaluatePaperInvestment(state, {
      price: 10,
      shares: 100,
      monthlyDividend: 0
    });

    expect(evaluation.cashScenario.label).toBe("現金化狙い");
    expect(evaluation.cashScenario.escapeRemainingAfter).toBe(evaluation.cashScenario.escapeRemainingBefore);
  });

  it("moves escape remaining closer when paper has dividend", () => {
    const state = replayEvents([init]);
    const evaluation = evaluatePaperInvestment(state, {
      price: 10,
      shares: 100,
      monthlyDividend: 100
    });

    expect(evaluation.cashScenario.label).toBe("購入候補");
    expect(evaluation.cashScenario.passiveIncomeAfter).toBe(600);
    expect(evaluation.cashScenario.escapeRemainingAfter).toBeLessThan(evaluation.cashScenario.escapeRemainingBefore);
  });
});
