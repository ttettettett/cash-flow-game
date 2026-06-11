import { RULES, RULESET_VERSION, SCHEMA_VERSION } from "./constants";
import { clampMoney, createId, normalizeBankLoanAmount } from "./rules";
import {
  escapeAchieved,
  monthlyCashFlow,
  totalExpenses,
  totalIncome,
  totalPassiveIncome
} from "./selectors";
import type {
  Asset,
  CashFlowAsset,
  FastTrackState,
  GameEvent,
  GameState,
  PaperAsset,
  ProfessionCard
} from "./types";

export function emptyState(createdAt = new Date(0).toISOString()): GameState {
  return {
    schemaVersion: SCHEMA_VERSION,
    rulesetVersion: RULESET_VERSION,
    phase: "setup",
    playerName: "",
    profession: "",
    currencySymbol: "$",
    cash: 0,
    salary: 0,
    passiveIncomeBase: 0,
    baseExpenses: 0,
    savings: 0,
    professionCard: undefined,
    childCount: 0,
    perChildExpense: 0,
    bankLoan: 0,
    assets: [],
    charityTurnsRemaining: 0,
    downsizedTurnsRemaining: 0,
    bankruptcyTurnsRemaining: 0,
    createdAt,
    updatedAt: createdAt
  };
}

function touch(state: GameState, event: GameEvent): GameState {
  return { ...state, updatedAt: event.createdAt };
}

function addBankLoan(state: GameState, amount = 0): GameState {
  const normalized = normalizeBankLoanAmount(amount);
  if (state.phase === "fastTrack" || normalized <= 0) return state;
  return {
    ...state,
    cash: state.cash + normalized,
    bankLoan: state.bankLoan + normalized
  };
}

function withAssetMeta<T extends Omit<Asset, "id" | "createdAt"> & { id?: string; createdAt?: string }>(
  asset: T,
  event: GameEvent
): Asset {
  return {
    ...asset,
    id: asset.id || createId("asset"),
    createdAt: asset.createdAt || event.createdAt
  } as unknown as Asset;
}

function updatePaperAfterSale(asset: PaperAsset, sharesSold: number): PaperAsset | null {
  const safeShares = Math.min(asset.shares, Math.max(0, sharesSold));
  const remainingShares = asset.shares - safeShares;
  if (remainingShares <= 0) return null;
  const ratio = remainingShares / asset.shares;
  return {
    ...asset,
    shares: remainingShares,
    monthlyDividend: Math.round(asset.monthlyDividend * ratio)
  };
}

function fastTrackWinState(fastTrack: FastTrackState): FastTrackState {
  return {
    ...fastTrack,
    won: fastTrack.dreamPurchased || fastTrack.cashflowDayIncome >= fastTrack.cashflowDayGoal
  };
}

export function applyEvent(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case "INIT_GAME": {
      const base = emptyState(event.createdAt);
      const professionCard = normalizeProfessionCard(event.professionCard);
      const salary = professionCard ? professionCard.income.salary : event.salary;
      const passiveIncomeBase = professionCard
        ? professionCard.income.interestDividends + professionCard.income.realEstateBusiness
        : event.passiveIncomeBase;
      const baseExpenses = professionCard
        ? professionCard.expenses.taxes +
          professionCard.expenses.homeMortgagePayment +
          professionCard.expenses.schoolLoanPayment +
          professionCard.expenses.carLoanPayment +
          professionCard.expenses.creditCardPayment +
          professionCard.expenses.retailPayment +
          professionCard.expenses.otherExpenses
        : event.baseExpenses;
      const savings = professionCard ? professionCard.assets.savings : event.savings;
      const perChildExpense = professionCard ? professionCard.expenses.perChildExpense : event.perChildExpense;
      const firstState = {
        ...base,
        phase: "ratRace" as const,
        playerName: event.playerName.trim(),
        profession: event.profession.trim(),
        currencySymbol: event.currencySymbol || "$",
        salary: clampMoney(salary),
        passiveIncomeBase: clampMoney(passiveIncomeBase),
        baseExpenses: clampMoney(baseExpenses),
        savings: clampMoney(savings),
        professionCard,
        perChildExpense: clampMoney(perChildExpense)
      };
      return {
        ...firstState,
        cash: monthlyCashFlow(firstState) + firstState.savings,
        updatedAt: event.createdAt
      };
    }
    case "PAYCHECK":
      return touch({ ...state, cash: state.cash + monthlyCashFlow(state) }, event);
    case "BUY_CF_ASSET": {
      const funded = addBankLoan(state, event.bankLoanAmount);
      const asset = withAssetMeta(event.asset, event) as CashFlowAsset;
      return touch(
        {
          ...funded,
          cash: funded.cash - clampMoney(asset.downPayment),
          assets: [...funded.assets, asset]
        },
        event
      );
    }
    case "BUY_PAPER_ASSET": {
      const funded = addBankLoan(state, event.bankLoanAmount);
      const asset = withAssetMeta(event.asset, event) as PaperAsset;
      return touch(
        {
          ...funded,
          cash: funded.cash - clampMoney(asset.costPerShare * asset.shares),
          assets: [...funded.assets, asset]
        },
        event
      );
    }
    case "SKIP_INVESTMENT":
      return touch(state, event);
    case "SELL_CF_ASSET": {
      const target = state.assets.find((asset): asset is CashFlowAsset => asset.type === "cashflow" && asset.id === event.assetId);
      if (!target) return touch(state, event);
      const settlement = clampMoney(event.salePrice) - clampMoney(event.loanBalance ?? target.loanBalance ?? 0);
      return touch(
        {
          ...state,
          cash: state.cash + settlement,
          assets: state.assets.filter((asset) => asset.id !== event.assetId)
        },
        event
      );
    }
    case "SELL_PAPER_ASSET": {
      const target = state.assets.find((asset): asset is PaperAsset => asset.type === "paper" && asset.id === event.assetId);
      if (!target) return touch(state, event);
      const sharesSold = Math.min(target.shares, Math.max(0, event.shares));
      const updated = updatePaperAfterSale(target, sharesSold);
      return touch(
        {
          ...state,
          cash: state.cash + clampMoney(event.salePricePerShare * sharesSold),
          assets: state.assets.flatMap((asset) => {
            if (asset.id !== event.assetId) return [asset];
            return updated ? [updated] : [];
          })
        },
        event
      );
    }
    case "DOODADS": {
      const funded = addBankLoan(state, event.bankLoanAmount);
      return touch({ ...funded, cash: funded.cash - clampMoney(event.amount) }, event);
    }
    case "ADD_BANK_LOAN":
      return touch(addBankLoan(state, event.amount), event);
    case "PAY_BANK_LOAN": {
      if (state.phase === "fastTrack") return touch(state, event);
      const amount = Math.min(normalizeBankLoanAmount(event.amount), state.bankLoan, Math.max(0, state.cash));
      return touch(
        {
          ...state,
          cash: state.cash - amount,
          bankLoan: state.bankLoan - amount
        },
        event
      );
    }
    case "BABY":
      return touch(
        {
          ...state,
          childCount: Math.min(RULES.maxChildren, state.childCount + 1)
        },
        event
      );
    case "DOWNSIZED": {
      const payment = totalExpenses(state);
      const funded = addBankLoan(state, event.bankLoanAmount);
      return touch(
        {
          ...funded,
          cash: funded.cash - payment,
          downsizedTurnsRemaining: RULES.downsizedTurns,
          charityTurnsRemaining: 0
        },
        event
      );
    }
    case "CHARITY": {
      const donation = Math.round(totalIncome(state) * RULES.charityTotalIncomeRate);
      return touch(
        {
          ...state,
          cash: state.cash - donation,
          charityTurnsRemaining: RULES.charityTurns
        },
        event
      );
    }
    case "DECREMENT_CHARITY":
      return touch({ ...state, charityTurnsRemaining: Math.max(0, state.charityTurnsRemaining - 1) }, event);
    case "DECREMENT_DOWNSIZED":
      return touch({ ...state, downsizedTurnsRemaining: Math.max(0, state.downsizedTurnsRemaining - 1) }, event);
    case "MANUAL_ADJUSTMENT":
      return touch(
        {
          ...state,
          cash: state.cash + (event.cashDelta ?? 0),
          salary: event.salary ?? state.salary,
          passiveIncomeBase: event.passiveIncomeBase ?? state.passiveIncomeBase,
          baseExpenses: event.baseExpenses ?? state.baseExpenses,
          savings: event.savings ?? state.savings,
          perChildExpense: event.perChildExpense ?? state.perChildExpense,
          childCount: Math.min(RULES.maxChildren, Math.max(0, event.childCount ?? state.childCount)),
          bankLoan: normalizeBankLoanAmount(event.bankLoan ?? state.bankLoan),
          bankruptcyTurnsRemaining: event.bankruptcyTurnsRemaining ?? state.bankruptcyTurnsRemaining,
          playerName: event.playerName ?? state.playerName,
          profession: event.profession ?? state.profession,
          currencySymbol: event.currencySymbol ?? state.currencySymbol
        },
        event
      );
    case "ENTER_FAST_TRACK": {
      if (!escapeAchieved(state)) return touch(state, event);
      const cashflowDayIncome = totalPassiveIncome(state) * RULES.fastTrackMultiplier;
      const fastTrack: FastTrackState = {
        cashflowDayIncome,
        cashflowDayGoal: cashflowDayIncome + RULES.fastTrackGoalIncrease,
        dreamPurchased: false,
        won: false
      };
      return touch(
        {
          ...state,
          phase: "fastTrack",
          cash: state.cash + cashflowDayIncome,
          fastTrack: fastTrackWinState(fastTrack)
        },
        event
      );
    }
    case "FAST_TRACK_CASHFLOW_DAY":
      if (!state.fastTrack) return touch(state, event);
      return touch({ ...state, cash: state.cash + state.fastTrack.cashflowDayIncome }, event);
    case "BUY_FAST_TRACK_BUSINESS": {
      if (!state.fastTrack) return touch(state, event);
      const fastTrack = fastTrackWinState({
        ...state.fastTrack,
        cashflowDayIncome: state.fastTrack.cashflowDayIncome + clampMoney(event.incomeIncrease)
      });
      return touch(
        {
          ...state,
          cash: state.cash - clampMoney(event.downPayment),
          fastTrack
        },
        event
      );
    }
    case "BUY_DREAM": {
      if (!state.fastTrack) return touch(state, event);
      const fastTrack = fastTrackWinState({
        ...state.fastTrack,
        dreamName: event.dreamName || state.fastTrack.dreamName,
        dreamCost: clampMoney(event.price),
        dreamPurchased: true
      });
      return touch({ ...state, cash: state.cash - clampMoney(event.price), fastTrack }, event);
    }
    case "FAST_TRACK_PAYMENT":
      return touch({ ...state, cash: state.cash - clampMoney(event.amount) }, event);
    default:
      return state;
  }
}

export function replayEvents(events: GameEvent[]): GameState {
  return events.reduce((state, event) => applyEvent(state, event), emptyState());
}

export function undoLastEvent(events: GameEvent[]): GameEvent[] {
  return events.slice(0, -1);
}

export function removeEvent(events: GameEvent[], eventId: string): GameEvent[] {
  return events.filter((event) => event.id !== eventId);
}

function normalizeProfessionCard(card: ProfessionCard | undefined): ProfessionCard | undefined {
  if (!card) return undefined;
  return {
    income: {
      salary: optionalMoney(card.income?.salary),
      interestDividends: optionalMoney(card.income?.interestDividends),
      realEstateBusiness: optionalMoney(card.income?.realEstateBusiness)
    },
    expenses: {
      taxes: optionalMoney(card.expenses?.taxes),
      homeMortgagePayment: optionalMoney(card.expenses?.homeMortgagePayment),
      schoolLoanPayment: optionalMoney(card.expenses?.schoolLoanPayment),
      carLoanPayment: optionalMoney(card.expenses?.carLoanPayment),
      creditCardPayment: optionalMoney(card.expenses?.creditCardPayment),
      retailPayment: optionalMoney(card.expenses?.retailPayment),
      otherExpenses: optionalMoney(card.expenses?.otherExpenses),
      perChildExpense: optionalMoney(card.expenses?.perChildExpense)
    },
    assets: {
      savings: optionalMoney(card.assets?.savings),
      stocksFundsCds: optionalMoney(card.assets?.stocksFundsCds),
      realEstateBusiness: optionalMoney(card.assets?.realEstateBusiness)
    },
    liabilities: {
      homeMortgage: optionalMoney(card.liabilities?.homeMortgage),
      schoolLoans: optionalMoney(card.liabilities?.schoolLoans),
      carLoans: optionalMoney(card.liabilities?.carLoans),
      creditCardDebt: optionalMoney(card.liabilities?.creditCardDebt),
      retailDebt: optionalMoney(card.liabilities?.retailDebt)
    }
  };
}

function optionalMoney(value: number | undefined): number {
  return clampMoney(value ?? 0);
}
