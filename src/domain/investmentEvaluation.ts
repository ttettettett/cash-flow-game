import { RULES } from "./constants";
import { annualRoi, totalExpenses, totalPassiveIncome } from "./selectors";
import { normalizeBankLoanAmount } from "./rules";
import type {
  CashScenarioEvaluation,
  GameState,
  InvestmentEvaluation,
  InvestmentVerdict,
  LoanScenarioEvaluation
} from "./types";

type CashFlowInput = {
  downPayment: number;
  monthlyCashFlow: number;
  bankLoanAmount?: number;
};

type PaperInput = {
  price: number;
  shares: number;
  monthlyDividend: number;
  expectedSalePrice?: number;
  bankLoanAmount?: number;
};

const labels: Record<InvestmentVerdict, string> = {
  cash_strong: "現金なら有力",
  borrow_strong: "借りても有力",
  candidate: "購入候補",
  caution: "注意",
  avoid: "見送り候補",
  cashout: "現金化狙い",
  cash_shortage: "現金不足"
};

export function verdictLabel(verdict: InvestmentVerdict): string {
  return labels[verdict];
}

export function evaluateCashFlowInvestment(state: GameState, input: CashFlowInput): InvestmentEvaluation {
  const downPayment = money(input.downPayment);
  const investmentMonthlyCashFlow = money(input.monthlyCashFlow);
  const bankLoanAmount = normalizeBankLoanAmount(input.bankLoanAmount ?? 0);
  const beforeExpenses = totalExpenses(state);
  const beforePassive = totalPassiveIncome(state);
  const beforeEscape = escapeRemainingFrom(beforeExpenses, beforePassive);

  const cashAfter = state.cash - downPayment;
  const cashPassiveAfter = beforePassive + investmentMonthlyCashFlow;
  const cashExpensesAfter = beforeExpenses;
  const cashScenario = buildCashScenario({
    verdict: cashFlowCashVerdict(state.cash, cashAfter, investmentMonthlyCashFlow, downPayment, beforeExpenses),
    cashAfter,
    netMonthlyChange: investmentMonthlyCashFlow,
    escapeRemainingBefore: beforeEscape,
    escapeRemainingAfter: escapeRemainingFrom(cashExpensesAfter, cashPassiveAfter),
    monthlyCashFlowAfter: state.salary + cashPassiveAfter - cashExpensesAfter,
    passiveIncomeAfter: cashPassiveAfter,
    expensesAfter: cashExpensesAfter,
    canBuyWithCash: cashAfter >= 0,
    annualRoi: annualRoi(investmentMonthlyCashFlow, downPayment),
    cashSafetyMonthsAfter: beforeExpenses > 0 ? cashAfter / beforeExpenses : null
  });

  const loanScenario = buildLoanScenario(
    state,
    beforeExpenses,
    beforePassive,
    beforeEscape,
    downPayment,
    investmentMonthlyCashFlow,
    bankLoanAmount
  );

  return fromScenario(loanScenario.bankLoanAmount > 0 ? loanScenario : cashScenario, cashScenario, loanScenario);
}

export function evaluatePaperInvestment(state: GameState, input: PaperInput): InvestmentEvaluation {
  const price = money(input.price);
  const shares = Math.max(0, Math.round(input.shares));
  const totalCost = price * shares;
  const monthlyDividend = money(input.monthlyDividend);
  const bankLoanAmount = normalizeBankLoanAmount(input.bankLoanAmount ?? 0);
  const beforeExpenses = totalExpenses(state);
  const beforePassive = totalPassiveIncome(state);
  const beforeEscape = escapeRemainingFrom(beforeExpenses, beforePassive);

  const cashAfter = state.cash - totalCost;
  const passiveAfter = beforePassive + monthlyDividend;
  const cashScenario = buildCashScenario({
    verdict: paperCashVerdict(cashAfter, monthlyDividend),
    cashAfter,
    netMonthlyChange: monthlyDividend,
    escapeRemainingBefore: beforeEscape,
    escapeRemainingAfter: escapeRemainingFrom(beforeExpenses, passiveAfter),
    monthlyCashFlowAfter: state.salary + passiveAfter - beforeExpenses,
    passiveIncomeAfter: passiveAfter,
    expensesAfter: beforeExpenses,
    canBuyWithCash: cashAfter >= 0,
    annualRoi: annualRoi(monthlyDividend, totalCost),
    cashSafetyMonthsAfter: beforeExpenses > 0 ? cashAfter / beforeExpenses : null
  });

  const loanScenario = buildLoanScenario(
    state,
    beforeExpenses,
    beforePassive,
    beforeEscape,
    totalCost,
    monthlyDividend,
    bankLoanAmount,
    monthlyDividend <= 0 ? "cashout" : undefined
  );

  const expectedSaleAmount = input.expectedSalePrice && input.expectedSalePrice > 0 ? money(input.expectedSalePrice) * shares : undefined;
  const expectedProfit = expectedSaleAmount === undefined ? undefined : expectedSaleAmount - totalCost;
  const breakEvenPrice = shares > 0 ? price : undefined;

  return {
    ...fromScenario(loanScenario.bankLoanAmount > 0 ? loanScenario : cashScenario, cashScenario, loanScenario),
    expectedSaleAmount,
    expectedProfit,
    breakEvenPrice
  };
}

function buildCashScenario(input: Omit<CashScenarioEvaluation, "label" | "reasons"> & { verdict: InvestmentVerdict }): CashScenarioEvaluation {
  return {
    ...input,
    label: verdictLabel(input.verdict),
    reasons: reasonsFor(input.verdict, "cash")
  };
}

function buildLoanScenario(
  state: GameState,
  beforeExpenses: number,
  beforePassive: number,
  beforeEscape: number,
  paymentAmount: number,
  investmentMonthlyCashFlow: number,
  bankLoanAmount: number,
  zeroIncomeVerdict?: InvestmentVerdict
): LoanScenarioEvaluation {
  const loanPaymentIncrease = Math.round(bankLoanAmount * RULES.bankLoanMonthlyRate);
  const cashAfter = state.cash + bankLoanAmount - paymentAmount;
  const expensesAfter = beforeExpenses + loanPaymentIncrease;
  const passiveIncomeAfter = beforePassive + investmentMonthlyCashFlow;
  const netMonthlyChange = investmentMonthlyCashFlow - loanPaymentIncrease;
  const verdict = loanVerdict(cashAfter, expensesAfter, netMonthlyChange, bankLoanAmount, zeroIncomeVerdict);

  return {
    verdict,
    label: verdictLabel(verdict),
    reasons: reasonsFor(verdict, "loan"),
    bankLoanAmount,
    loanPaymentIncrease,
    cashAfter,
    netMonthlyChange,
    escapeRemainingBefore: beforeEscape,
    escapeRemainingAfter: escapeRemainingFrom(expensesAfter, passiveIncomeAfter),
    monthlyCashFlowAfter: state.salary + passiveIncomeAfter - expensesAfter,
    passiveIncomeAfter,
    expensesAfter
  };
}

function fromScenario(
  primary: CashScenarioEvaluation | LoanScenarioEvaluation,
  cashScenario: CashScenarioEvaluation,
  loanScenario: LoanScenarioEvaluation
): InvestmentEvaluation {
  return {
    verdict: primary.verdict,
    label: primary.label,
    reasons: primary.reasons,
    cashScenario,
    loanScenario
  };
}

function cashFlowCashVerdict(
  currentCash: number,
  cashAfter: number,
  investmentMonthlyCashFlow: number,
  downPayment: number,
  expenses: number
): InvestmentVerdict {
  if (cashAfter < 0) return "cash_shortage";
  if (investmentMonthlyCashFlow <= 0) return "avoid";
  if (expenses > 0 && cashAfter / expenses < 0.5) return "caution";
  const roi = annualRoi(investmentMonthlyCashFlow, downPayment);
  if (roi !== null && roi >= 0.5 && (expenses <= 0 || cashAfter / expenses >= 1) && currentCash >= downPayment) {
    return "cash_strong";
  }
  return "candidate";
}

function paperCashVerdict(cashAfter: number, monthlyDividend: number): InvestmentVerdict {
  if (cashAfter < 0) return "cash_shortage";
  if (monthlyDividend <= 0) return "cashout";
  return "candidate";
}

function loanVerdict(
  cashAfter: number,
  expensesAfter: number,
  netMonthlyChange: number,
  bankLoanAmount: number,
  zeroIncomeVerdict?: InvestmentVerdict
): InvestmentVerdict {
  if (cashAfter < 0) return "cash_shortage";
  if (bankLoanAmount <= 0 && zeroIncomeVerdict) return zeroIncomeVerdict;
  if (netMonthlyChange <= 0) return "avoid";
  if (expensesAfter > 0 && cashAfter / expensesAfter < 0.5) return "caution";
  return bankLoanAmount > 0 ? "borrow_strong" : "candidate";
}

function reasonsFor(verdict: InvestmentVerdict, scenario: "cash" | "loan"): string[] {
  switch (verdict) {
    case "cash_strong":
      return ["毎月の手残りが増えます", "脱出に近づきます"];
    case "borrow_strong":
      return ["借りても毎月プラスです", "脱出に近づきます"];
    case "candidate":
      return ["脱出に近づきます"];
    case "caution":
      return scenario === "loan"
        ? ["借りても毎月プラスですが、手元の現金が少なくなります"]
        : ["手元の現金がかなり少なくなります"];
    case "avoid":
      return scenario === "loan" ? ["借りると毎月の手残りが減ります"] : ["毎月の手残りが増えません"];
    case "cashout":
      return ["脱出には直接効きません", "Marketで売る前提の投資です"];
    case "cash_shortage":
      return scenario === "loan" ? ["借りても現金が足りません"] : ["現金だけでは買えません"];
  }
}

function escapeRemainingFrom(expenses: number, passiveIncome: number): number {
  if (passiveIncome > expenses) return 0;
  return expenses - passiveIncome + 1;
}

function money(value: number | undefined): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value || 0));
}
