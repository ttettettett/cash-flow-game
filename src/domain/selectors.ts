import { RULES } from "./constants";
import type { CashFlowAsset, GameState, PaperAsset } from "./types";

export function cashFlowAssets(state: GameState): CashFlowAsset[] {
  return state.assets.filter((asset): asset is CashFlowAsset => asset.type === "cashflow");
}

export function paperAssets(state: GameState): PaperAsset[] {
  return state.assets.filter((asset): asset is PaperAsset => asset.type === "paper");
}

export function totalPassiveIncome(state: GameState): number {
  return (
    state.passiveIncomeBase +
    cashFlowAssets(state).reduce((sum, asset) => sum + asset.monthlyCashFlow, 0) +
    paperAssets(state).reduce((sum, asset) => sum + asset.monthlyDividend, 0)
  );
}

export function bankLoanPayment(state: GameState): number {
  return state.bankLoan * RULES.bankLoanMonthlyRate;
}

export function childExpenses(state: GameState): number {
  return state.childCount * state.perChildExpense;
}

export function totalExpenses(state: GameState): number {
  return state.baseExpenses + childExpenses(state) + bankLoanPayment(state);
}

export function totalIncome(state: GameState): number {
  return state.salary + totalPassiveIncome(state);
}

export function monthlyCashFlow(state: GameState): number {
  return totalIncome(state) - totalExpenses(state);
}

export function escapeAchieved(state: GameState): boolean {
  return totalPassiveIncome(state) > totalExpenses(state);
}

export function escapeRemaining(state: GameState): number {
  if (escapeAchieved(state)) return 0;
  return totalExpenses(state) - totalPassiveIncome(state) + 1;
}

export function cashSafetyMonths(state: GameState): number {
  const expenses = totalExpenses(state);
  return expenses > 0 ? state.cash / expenses : Number.POSITIVE_INFINITY;
}

export function annualRoi(monthlyCashFlowFromAsset: number, downPayment: number): number | null {
  if (downPayment <= 0) return null;
  return (monthlyCashFlowFromAsset * 12) / downPayment;
}

export function loanNeededForShortfall(shortfall: number): number {
  if (shortfall <= 0) return 0;
  return Math.ceil(shortfall / RULES.bankLoanIncrement) * RULES.bankLoanIncrement;
}

export function investmentLoanBalances(state: GameState): number {
  return cashFlowAssets(state).reduce((sum, asset) => sum + (asset.loanBalance || 0), 0);
}

export function fastTrackGoalRemaining(state: GameState): number {
  if (!state.fastTrack) return 0;
  return Math.max(0, state.fastTrack.cashflowDayGoal - state.fastTrack.cashflowDayIncome);
}

