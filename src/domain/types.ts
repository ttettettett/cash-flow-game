export type Phase = "setup" | "ratRace" | "fastTrack";

export type CashFlowAssetKind = "realEstate" | "business" | "other";
export type PaperAssetKind = "stock" | "fund" | "cd";
export type CurrencyCode = "$" | "¥" | "€" | "£";

export type ProfessionCard = {
  income: {
    salary: number;
    interestDividends: number;
    realEstateBusiness: number;
  };
  expenses: {
    taxes: number;
    homeMortgagePayment: number;
    schoolLoanPayment: number;
    carLoanPayment: number;
    creditCardPayment: number;
    retailPayment: number;
    otherExpenses: number;
    perChildExpense: number;
  };
  assets: {
    savings: number;
    stocksFundsCds: number;
    realEstateBusiness: number;
  };
  liabilities: {
    homeMortgage: number;
    schoolLoans: number;
    carLoans: number;
    creditCardDebt: number;
    retailDebt: number;
  };
};

export type InvestmentVerdict =
  | "cash_strong"
  | "borrow_strong"
  | "candidate"
  | "caution"
  | "avoid"
  | "cashout"
  | "cash_shortage";

export type ScenarioEvaluation = {
  verdict: InvestmentVerdict;
  label: string;
  reasons: string[];
  cashAfter: number;
  netMonthlyChange: number;
  escapeRemainingBefore: number;
  escapeRemainingAfter: number;
  monthlyCashFlowAfter: number;
  passiveIncomeAfter: number;
  expensesAfter: number;
};

export type CashScenarioEvaluation = ScenarioEvaluation & {
  canBuyWithCash: boolean;
  annualRoi: number | null;
  cashSafetyMonthsAfter: number | null;
};

export type LoanScenarioEvaluation = ScenarioEvaluation & {
  bankLoanAmount: number;
  loanPaymentIncrease: number;
};

export type InvestmentEvaluation = {
  verdict: InvestmentVerdict;
  label: string;
  reasons: string[];
  cashScenario: CashScenarioEvaluation;
  loanScenario?: LoanScenarioEvaluation;
  expectedSaleAmount?: number;
  expectedProfit?: number;
  breakEvenPrice?: number;
};

export type CashFlowAsset = {
  id: string;
  type: "cashflow";
  kind: CashFlowAssetKind;
  name: string;
  downPayment: number;
  monthlyCashFlow: number;
  loanBalance?: number;
  cardName?: string;
  dealSize?: "small" | "big" | "";
  purchasePrice?: number;
  roiPercent?: number;
  memo?: string;
  createdAt: string;
};

export type PaperAsset = {
  id: string;
  type: "paper";
  kind: PaperAssetKind;
  symbol: string;
  shares: number;
  costPerShare: number;
  monthlyDividend: number;
  cardName?: string;
  expectedSalePrice?: number;
  memo?: string;
  createdAt: string;
};

export type Asset = CashFlowAsset | PaperAsset;

export type FastTrackState = {
  cashflowDayIncome: number;
  cashflowDayGoal: number;
  dreamName?: string;
  dreamCost?: number;
  dreamPurchased: boolean;
  won: boolean;
};

export type GameState = {
  schemaVersion: number;
  rulesetVersion: string;
  phase: Phase;
  playerName: string;
  profession: string;
  currencySymbol: CurrencyCode;
  cash: number;
  salary: number;
  passiveIncomeBase: number;
  baseExpenses: number;
  savings: number;
  professionCard?: ProfessionCard;
  childCount: number;
  perChildExpense: number;
  bankLoan: number;
  assets: Asset[];
  charityTurnsRemaining: number;
  downsizedTurnsRemaining: number;
  bankruptcyTurnsRemaining: number;
  fastTrack?: FastTrackState;
  createdAt: string;
  updatedAt: string;
};

type BaseEvent = {
  id: string;
  createdAt: string;
};

export type InitGameEvent = BaseEvent & {
  type: "INIT_GAME";
  playerName: string;
  profession: string;
  salary: number;
  passiveIncomeBase: number;
  baseExpenses: number;
  savings: number;
  perChildExpense: number;
  professionCard?: ProfessionCard;
  currencySymbol?: CurrencyCode;
};

export type PaycheckEvent = BaseEvent & {
  type: "PAYCHECK";
};

export type BuyCashFlowAssetEvent = BaseEvent & {
  type: "BUY_CF_ASSET";
  asset: Omit<CashFlowAsset, "id" | "createdAt"> & { id?: string; createdAt?: string };
  bankLoanAmount?: number;
  evaluation?: InvestmentEvaluation;
};

export type BuyPaperAssetEvent = BaseEvent & {
  type: "BUY_PAPER_ASSET";
  asset: Omit<PaperAsset, "id" | "createdAt"> & { id?: string; createdAt?: string };
  bankLoanAmount?: number;
  evaluation?: InvestmentEvaluation;
};

export type SkipInvestmentEvent = BaseEvent & {
  type: "SKIP_INVESTMENT";
  cardType: "cashflow" | "paper" | "other";
  cardName?: string;
  memo?: string;
  evaluation?: InvestmentEvaluation;
};

export type SellCashFlowAssetEvent = BaseEvent & {
  type: "SELL_CF_ASSET";
  assetId: string;
  salePrice: number;
  loanBalance?: number;
  memo?: string;
};

export type SellPaperAssetEvent = BaseEvent & {
  type: "SELL_PAPER_ASSET";
  assetId: string;
  salePricePerShare: number;
  shares: number;
  memo?: string;
};

export type DoodadsEvent = BaseEvent & {
  type: "DOODADS";
  amount: number;
  memo?: string;
  bankLoanAmount?: number;
};

export type AddBankLoanEvent = BaseEvent & {
  type: "ADD_BANK_LOAN";
  amount: number;
};

export type PayBankLoanEvent = BaseEvent & {
  type: "PAY_BANK_LOAN";
  amount: number;
};

export type BabyEvent = BaseEvent & {
  type: "BABY";
};

export type DownsizedEvent = BaseEvent & {
  type: "DOWNSIZED";
  bankLoanAmount?: number;
};

export type CharityEvent = BaseEvent & {
  type: "CHARITY";
};

export type DecrementCharityEvent = BaseEvent & {
  type: "DECREMENT_CHARITY";
};

export type DecrementDownsizedEvent = BaseEvent & {
  type: "DECREMENT_DOWNSIZED";
};

export type ManualAdjustmentEvent = BaseEvent & {
  type: "MANUAL_ADJUSTMENT";
  note?: string;
  cashDelta?: number;
  salary?: number;
  passiveIncomeBase?: number;
  baseExpenses?: number;
  savings?: number;
  perChildExpense?: number;
  childCount?: number;
  bankLoan?: number;
  bankruptcyTurnsRemaining?: number;
  playerName?: string;
  profession?: string;
  currencySymbol?: CurrencyCode;
};

export type EnterFastTrackEvent = BaseEvent & {
  type: "ENTER_FAST_TRACK";
};

export type FastTrackCashflowDayEvent = BaseEvent & {
  type: "FAST_TRACK_CASHFLOW_DAY";
};

export type BuyFastTrackBusinessEvent = BaseEvent & {
  type: "BUY_FAST_TRACK_BUSINESS";
  downPayment: number;
  incomeIncrease: number;
};

export type BuyDreamEvent = BaseEvent & {
  type: "BUY_DREAM";
  dreamName?: string;
  price: number;
};

export type FastTrackPaymentEvent = BaseEvent & {
  type: "FAST_TRACK_PAYMENT";
  amount: number;
  memo?: string;
};

export type GameEvent =
  | InitGameEvent
  | PaycheckEvent
  | BuyCashFlowAssetEvent
  | BuyPaperAssetEvent
  | SkipInvestmentEvent
  | SellCashFlowAssetEvent
  | SellPaperAssetEvent
  | DoodadsEvent
  | AddBankLoanEvent
  | PayBankLoanEvent
  | BabyEvent
  | DownsizedEvent
  | CharityEvent
  | DecrementCharityEvent
  | DecrementDownsizedEvent
  | ManualAdjustmentEvent
  | EnterFastTrackEvent
  | FastTrackCashflowDayEvent
  | BuyFastTrackBusinessEvent
  | BuyDreamEvent
  | FastTrackPaymentEvent;

type WithoutMeta<T> = T extends BaseEvent ? Omit<T, "id" | "createdAt"> : never;

export type GameEventInput = WithoutMeta<GameEvent>;

export type StoredData = {
  schemaVersion: number;
  events: GameEvent[];
  snapshot?: GameState;
  updatedAt: string;
};
