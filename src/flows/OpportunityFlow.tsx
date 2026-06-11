import { useMemo, useState, type ReactNode } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { evaluateCashFlowInvestment, evaluatePaperInvestment } from "../domain/investmentEvaluation";
import { formatMoney, formatNumber, formatPercent, formatSignedMoney } from "../domain/format";
import { normalizeBankLoanAmount } from "../domain/rules";
import {
  cashFlowAssets,
  escapeRemaining,
  loanNeededForShortfall,
  monthlyCashFlow,
  totalExpenses,
  totalPassiveIncome
} from "../domain/selectors";
import type {
  CashFlowAssetKind,
  CashScenarioEvaluation,
  InvestmentEvaluation,
  LoanScenarioEvaluation,
  PaperAssetKind
} from "../domain/types";
import type { FlowProps } from "./types";

type CardMode = "cashflow" | "paper";
type DealSize = "small" | "big" | "";
type LoanMode = "none" | "shortfall" | "partial" | "full" | "manual";
type ScenarioMode = "cash" | "loan";

export function OpportunityFlow({ state, onCommit, onClose }: FlowProps) {
  const [mode, setMode] = useState<CardMode>("cashflow");
  const [cardName, setCardName] = useState("");
  const [dealSize, setDealSize] = useState<DealSize>("");
  const [kind, setKind] = useState<CashFlowAssetKind>("realEstate");
  const [assetName, setAssetName] = useState("");
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [downPayment, setDownPayment] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [loanBalance, setLoanBalance] = useState(0);
  const [roiPercent, setRoiPercent] = useState(0);
  const [memo, setMemo] = useState("");
  const [paperKind, setPaperKind] = useState<PaperAssetKind>("stock");
  const [symbol, setSymbol] = useState("");
  const [price, setPrice] = useState(0);
  const [shares, setShares] = useState(0);
  const [dividend, setDividend] = useState(0);
  const [expectedSalePrice, setExpectedSalePrice] = useState(0);
  const [loanMode, setLoanMode] = useState<LoanMode>("full");
  const [partialLoanAmount, setPartialLoanAmount] = useState(1000);
  const [manualLoanAmount, setManualLoanAmount] = useState(1000);
  const [scenarioMode, setScenarioMode] = useState<ScenarioMode>("cash");

  const paymentAmount = mode === "paper" ? price * shares : downPayment;
  const bankLoanAmount = selectedLoanAmount(loanMode, paymentAmount, state.cash, partialLoanAmount, manualLoanAmount);
  const name = assetName.trim() || defaultAssetName(state, kind);

  const cashflowEvaluation = useMemo(
    () =>
      evaluateCashFlowInvestment(state, {
        downPayment,
        monthlyCashFlow: monthlyIncome,
        bankLoanAmount
      }),
    [bankLoanAmount, downPayment, monthlyIncome, state]
  );
  const paperEvaluation = useMemo(
    () =>
      evaluatePaperInvestment(state, {
        price,
        shares,
        monthlyDividend: dividend,
        expectedSalePrice,
        bankLoanAmount
      }),
    [bankLoanAmount, dividend, expectedSalePrice, price, shares, state]
  );

  const activeEvaluation = mode === "paper" ? paperEvaluation : cashflowEvaluation;
  const canRecordCashflow = downPayment > 0 || monthlyIncome > 0;
  const canRecordPaper = price > 0 && shares > 0;

  return (
    <div className="stack">
      <section className="card stack">
        <h3 className="section-title">投資カードを入力</h3>
        <p className="muted">カードに書かれている内容を入力してください。</p>
        <div className="button-grid">
          <button className={`btn ${mode === "cashflow" ? "is-selected" : ""}`} type="button" onClick={() => setMode("cashflow")}>
            不動産 / ビジネス
          </button>
          <button className={`btn ${mode === "paper" ? "is-selected" : ""}`} type="button" onClick={() => setMode("paper")}>
            株 / 投資信託 / CD
          </button>
        </div>
      </section>

      {mode === "cashflow" ? (
        <CashFlowCardFields
          cardName={cardName}
          setCardName={setCardName}
          dealSize={dealSize}
          setDealSize={setDealSize}
          kind={kind}
          setKind={setKind}
          assetName={assetName}
          setAssetName={setAssetName}
          fallbackName={name}
          purchasePrice={purchasePrice}
          setPurchasePrice={setPurchasePrice}
          downPayment={downPayment}
          setDownPayment={setDownPayment}
          monthlyIncome={monthlyIncome}
          setMonthlyIncome={setMonthlyIncome}
          loanBalance={loanBalance}
          setLoanBalance={setLoanBalance}
          roiPercent={roiPercent}
          setRoiPercent={setRoiPercent}
          memo={memo}
          setMemo={setMemo}
        />
      ) : null}

      {mode === "paper" ? (
        <PaperCardFields
          cardName={cardName}
          setCardName={setCardName}
          paperKind={paperKind}
          setPaperKind={setPaperKind}
          symbol={symbol}
          setSymbol={setSymbol}
          price={price}
          setPrice={setPrice}
          shares={shares}
          setShares={setShares}
          dividend={dividend}
          setDividend={setDividend}
          expectedSalePrice={expectedSalePrice}
          setExpectedSalePrice={setExpectedSalePrice}
          memo={memo}
          setMemo={setMemo}
        />
      ) : null}

      {mode === "cashflow" || mode === "paper" ? (
        <>
          <InvestmentCheck
            state={state}
            evaluation={activeEvaluation}
            scenarioMode={scenarioMode}
            setScenarioMode={setScenarioMode}
            loanSelector={
              <LoanSelector
                loanMode={loanMode}
                setLoanMode={setLoanMode}
                partialLoanAmount={partialLoanAmount}
                setPartialLoanAmount={setPartialLoanAmount}
                manualLoanAmount={manualLoanAmount}
                setManualLoanAmount={setManualLoanAmount}
                paymentAmount={paymentAmount}
                currentCash={state.cash}
                currency={state.currencySymbol}
              />
            }
          />
        </>
      ) : null}

      {mode === "paper" && paperEvaluation.expectedSaleAmount !== undefined ? (
        <section className="card stack">
          <h3 className="section-title">想定売却</h3>
          <div className="split">
            <span>想定売却額</span>
            <strong>{formatMoney(paperEvaluation.expectedSaleAmount, state.currencySymbol)}</strong>
          </div>
          <div className="split">
            <span>想定利益</span>
            <strong>{formatSignedMoney(paperEvaluation.expectedProfit || 0, state.currencySymbol)}</strong>
          </div>
          <div className="split">
            <span>損益分岐単価</span>
            <strong>{formatMoney(paperEvaluation.breakEvenPrice || 0, state.currencySymbol)}</strong>
          </div>
        </section>
      ) : null}

      <div className="sheet-actions sheet-actions--wrap">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        {mode === "cashflow" ? (
          <>
            <button
              className="btn btn--primary"
              type="button"
              disabled={!canRecordCashflow || !cashflowEvaluation.cashScenario.canBuyWithCash}
              onClick={() => {
                onCommit({
                  type: "BUY_CF_ASSET",
                  evaluation: evaluateCashFlowInvestment(state, { downPayment, monthlyCashFlow: monthlyIncome, bankLoanAmount: 0 }),
                  asset: {
                    type: "cashflow",
                    kind,
                    name,
                    cardName: cardName.trim() || undefined,
                    dealSize,
                    purchasePrice,
                    downPayment,
                    monthlyCashFlow: monthlyIncome,
                    loanBalance,
                    roiPercent: roiPercent || undefined,
                    memo: memo.trim() || undefined
                  }
                });
                onClose();
              }}
            >
              現金で買う
            </button>
            <button
              className="btn btn--primary"
              type="button"
              disabled={!canRecordCashflow || bankLoanAmount <= 0 || (cashflowEvaluation.loanScenario?.cashAfter ?? -1) < 0}
              onClick={() => {
                onCommit({
                  type: "BUY_CF_ASSET",
                  bankLoanAmount,
                  evaluation: cashflowEvaluation,
                  asset: {
                    type: "cashflow",
                    kind,
                    name,
                    cardName: cardName.trim() || undefined,
                    dealSize,
                    purchasePrice,
                    downPayment,
                    monthlyCashFlow: monthlyIncome,
                    loanBalance,
                    roiPercent: roiPercent || undefined,
                    memo: memo.trim() || undefined
                  }
                });
                onClose();
              }}
            >
              銀行ローンで買う
            </button>
          </>
        ) : null}
        {mode === "paper" ? (
          <>
            <button
              className="btn btn--primary"
              type="button"
              disabled={!canRecordPaper || !paperEvaluation.cashScenario.canBuyWithCash}
              onClick={() => {
                onCommit({
                  type: "BUY_PAPER_ASSET",
                  evaluation: evaluatePaperInvestment(state, {
                    price,
                    shares,
                    monthlyDividend: dividend,
                    expectedSalePrice,
                    bankLoanAmount: 0
                  }),
                  asset: {
                    type: "paper",
                    kind: paperKind,
                    cardName: cardName.trim() || undefined,
                    symbol: symbol.trim() || "株・投資信託",
                    shares,
                    costPerShare: price,
                    monthlyDividend: dividend,
                    expectedSalePrice,
                    memo: memo.trim() || undefined
                  }
                });
                onClose();
              }}
            >
              現金で買う
            </button>
            <button
              className="btn btn--primary"
              type="button"
              disabled={!canRecordPaper || bankLoanAmount <= 0 || (paperEvaluation.loanScenario?.cashAfter ?? -1) < 0}
              onClick={() => {
                onCommit({
                  type: "BUY_PAPER_ASSET",
                  bankLoanAmount,
                  evaluation: paperEvaluation,
                  asset: {
                    type: "paper",
                    kind: paperKind,
                    cardName: cardName.trim() || undefined,
                    symbol: symbol.trim() || "株・投資信託",
                    shares,
                    costPerShare: price,
                    monthlyDividend: dividend,
                    expectedSalePrice,
                    memo: memo.trim() || undefined
                  }
                });
                onClose();
              }}
            >
              銀行ローンで買う
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

function CashFlowCardFields({
  cardName,
  setCardName,
  dealSize,
  setDealSize,
  kind,
  setKind,
  assetName,
  setAssetName,
  fallbackName,
  purchasePrice,
  setPurchasePrice,
  downPayment,
  setDownPayment,
  monthlyIncome,
  setMonthlyIncome,
  loanBalance,
  setLoanBalance,
  roiPercent,
  setRoiPercent,
  memo,
  setMemo
}: {
  cardName: string;
  setCardName: (value: string) => void;
  dealSize: DealSize;
  setDealSize: (value: DealSize) => void;
  kind: CashFlowAssetKind;
  setKind: (value: CashFlowAssetKind) => void;
  assetName: string;
  setAssetName: (value: string) => void;
  fallbackName: string;
  purchasePrice: number;
  setPurchasePrice: (value: number) => void;
  downPayment: number;
  setDownPayment: (value: number) => void;
  monthlyIncome: number;
  setMonthlyIncome: (value: number) => void;
  loanBalance: number;
  setLoanBalance: (value: number) => void;
  roiPercent: number;
  setRoiPercent: (value: number) => void;
  memo: string;
  setMemo: (value: string) => void;
}) {
  return (
    <section className="card stack">
      <div className="form-grid">
        <div className="field">
          <label>
            カード名 任意
            <input value={cardName} onChange={(event) => setCardName(event.target.value)} placeholder="カードの見出し" />
          </label>
        </div>
        <div className="field">
          <label>
            Deal 任意
            <select value={dealSize} onChange={(event) => setDealSize(event.target.value as DealSize)}>
              <option value="">未選択</option>
              <option value="small">Small Deal</option>
              <option value="big">Big Deal</option>
            </select>
          </label>
        </div>
        <div className="field">
          <label>
            種類
            <select value={kind} onChange={(event) => setKind(event.target.value as CashFlowAssetKind)}>
              <option value="realEstate">不動産</option>
              <option value="business">ビジネス</option>
            </select>
          </label>
        </div>
        <div className="field">
          <label>
            資産名 任意
            <input value={assetName} onChange={(event) => setAssetName(event.target.value)} placeholder={fallbackName} />
          </label>
        </div>
        <NumberInput label="価格" value={purchasePrice} onChange={setPurchasePrice} />
        <NumberInput label="頭金" value={downPayment} onChange={setDownPayment} />
        <NumberInput label="ローン" value={loanBalance} onChange={setLoanBalance} />
        <NumberInput label="キャッシュフロー" value={monthlyIncome} onChange={setMonthlyIncome} />
        <NumberInput label="ROI 任意" value={roiPercent} onChange={setRoiPercent} step={0.1} help="カードに書かれている%を入力" />
      </div>
      <div className="field">
        <label>
          メモ 任意
          <input value={memo} onChange={(event) => setMemo(event.target.value)} />
        </label>
      </div>
    </section>
  );
}

function PaperCardFields({
  cardName,
  setCardName,
  paperKind,
  setPaperKind,
  symbol,
  setSymbol,
  price,
  setPrice,
  shares,
  setShares,
  dividend,
  setDividend,
  expectedSalePrice,
  setExpectedSalePrice,
  memo,
  setMemo
}: {
  cardName: string;
  setCardName: (value: string) => void;
  paperKind: PaperAssetKind;
  setPaperKind: (value: PaperAssetKind) => void;
  symbol: string;
  setSymbol: (value: string) => void;
  price: number;
  setPrice: (value: number) => void;
  shares: number;
  setShares: (value: number) => void;
  dividend: number;
  setDividend: (value: number) => void;
  expectedSalePrice: number;
  setExpectedSalePrice: (value: number) => void;
  memo: string;
  setMemo: (value: string) => void;
}) {
  return (
    <section className="card stack">
      <div className="form-grid">
        <div className="field">
          <label>
            カード名 任意
            <input value={cardName} onChange={(event) => setCardName(event.target.value)} placeholder="カードの見出し" />
          </label>
        </div>
        <div className="field">
          <label>
            種類
            <select value={paperKind} onChange={(event) => setPaperKind(event.target.value as PaperAssetKind)}>
              <option value="stock">株</option>
              <option value="fund">投資信託</option>
              <option value="cd">CD</option>
            </select>
          </label>
        </div>
        <div className="field">
          <label>
            銘柄
            <input value={symbol} onChange={(event) => setSymbol(event.target.value)} placeholder="OK4Uなど" />
          </label>
        </div>
        <NumberInput label="1株の値段" value={price} onChange={setPrice} />
        <NumberInput label="株数" value={shares} onChange={setShares} />
        <NumberInput label="配当 任意" value={dividend} onChange={setDividend} />
        <NumberInput label="想定売却単価 任意" value={expectedSalePrice} onChange={setExpectedSalePrice} />
      </div>
      <div className="field">
        <label>
          メモ 任意
          <input value={memo} onChange={(event) => setMemo(event.target.value)} />
        </label>
      </div>
    </section>
  );
}

function LoanSelector({
  loanMode,
  setLoanMode,
  partialLoanAmount,
  setPartialLoanAmount,
  manualLoanAmount,
  setManualLoanAmount,
  paymentAmount,
  currentCash,
  currency
}: {
  loanMode: LoanMode;
  setLoanMode: (value: LoanMode) => void;
  partialLoanAmount: number;
  setPartialLoanAmount: (value: number) => void;
  manualLoanAmount: number;
  setManualLoanAmount: (value: number) => void;
  paymentAmount: number;
  currentCash: number;
  currency: FlowProps["state"]["currencySymbol"];
}) {
  const shortfallLoan = loanNeededForShortfall(Math.max(0, paymentAmount - currentCash));
  const fullLoan = normalizeBankLoanAmount(paymentAmount);

  return (
    <section className="card stack">
      <h3 className="section-title">銀行ローン比較</h3>
      <p className="muted">現金が足りていても、借りた場合の比較を見られます。</p>
      <div className="button-grid">
        <button className={`btn ${loanMode === "none" ? "is-selected" : ""}`} type="button" onClick={() => setLoanMode("none")}>
          借りない
        </button>
        <button className={`btn ${loanMode === "shortfall" ? "is-selected" : ""}`} type="button" onClick={() => setLoanMode("shortfall")}>
          不足分だけ {formatMoney(shortfallLoan, currency)}
        </button>
        <button className={`btn ${loanMode === "partial" ? "is-selected" : ""}`} type="button" onClick={() => setLoanMode("partial")}>
          一部を借りる
        </button>
        <button className={`btn ${loanMode === "full" ? "is-selected" : ""}`} type="button" onClick={() => setLoanMode("full")}>
          全額借りる {formatMoney(fullLoan, currency)}
        </button>
        <button className={`btn ${loanMode === "manual" ? "is-selected" : ""}`} type="button" onClick={() => setLoanMode("manual")}>
          手入力
        </button>
      </div>
      {loanMode === "partial" ? <NumberInput label="一部借入額" value={partialLoanAmount} onChange={setPartialLoanAmount} step={1000} /> : null}
      {loanMode === "manual" ? <NumberInput label="借入額" value={manualLoanAmount} onChange={setManualLoanAmount} step={1000} /> : null}
    </section>
  );
}

function InvestmentCheck({
  state,
  evaluation,
  scenarioMode,
  setScenarioMode,
  loanSelector
}: {
  state: FlowProps["state"];
  evaluation: InvestmentEvaluation;
  scenarioMode: ScenarioMode;
  setScenarioMode: (value: ScenarioMode) => void;
  loanSelector: ReactNode;
}) {
  return (
    <section className="stack">
      <h3 className="section-title">買う前チェック</h3>
      <div className="segmented" role="tablist" aria-label="購入方法">
        <button
          className={`btn ${scenarioMode === "cash" ? "is-selected" : ""}`}
          type="button"
          role="tab"
          aria-selected={scenarioMode === "cash"}
          onClick={() => setScenarioMode("cash")}
        >
          現金で買う
        </button>
        <button
          className={`btn ${scenarioMode === "loan" ? "is-selected" : ""}`}
          type="button"
          role="tab"
          aria-selected={scenarioMode === "loan"}
          onClick={() => setScenarioMode("loan")}
        >
          銀行ローン
        </button>
      </div>
      {scenarioMode === "loan" ? loanSelector : null}
      <div className="scenario-grid">
        {scenarioMode === "cash" ? <CashScenarioCard state={state} scenario={evaluation.cashScenario} /> : null}
        {scenarioMode === "loan" && evaluation.loanScenario ? <LoanScenarioCard state={state} scenario={evaluation.loanScenario} /> : null}
      </div>
    </section>
  );
}

function CashScenarioCard({ state, scenario }: { state: FlowProps["state"]; scenario: CashScenarioEvaluation }) {
  return (
    <section className="scenario-card">
      <h4>現金で買う場合</h4>
      <p className={`verdict verdict--${scenario.verdict}`}>{scenario.label}</p>
      <p className="muted">{scenario.canBuyWithCash ? "買える" : "現金不足"}</p>
      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "現金", before: state.cash, after: scenario.cashAfter },
          { label: "不労所得", before: totalPassiveIncome(state), after: scenario.passiveIncomeAfter },
          { label: "支出", before: totalExpenses(state), after: scenario.expensesAfter },
          { label: "毎月の手残り", before: monthlyCashFlow(state), after: scenario.monthlyCashFlowAfter },
          { label: "脱出まで", before: escapeRemaining(state), after: scenario.escapeRemainingAfter }
        ]}
      />
      <ScenarioFacts
        rows={[
          ["年間利回り", formatPercent(scenario.annualRoi)],
          ["現金の持ち月数", scenario.cashSafetyMonthsAfter === null ? "十分" : `${formatNumber(scenario.cashSafetyMonthsAfter)}か月`]
        ]}
      />
      <Reasons reasons={scenario.reasons} />
    </section>
  );
}

function LoanScenarioCard({ state, scenario }: { state: FlowProps["state"]; scenario: LoanScenarioEvaluation }) {
  return (
    <section className="scenario-card">
      <h4>銀行ローンを使う場合</h4>
      <p className={`verdict verdict--${scenario.verdict}`}>{scenario.label}</p>
      <ScenarioFacts
        rows={[
          ["借入額", formatMoney(scenario.bankLoanAmount, state.currencySymbol)],
          ["ローン支払い増加", `${formatMoney(scenario.loanPaymentIncrease, state.currencySymbol)} /月`],
          ["この投資で増えるお金", `${formatMoney(scenario.netMonthlyChange + scenario.loanPaymentIncrease, state.currencySymbol)} /月`],
          ["差し引き", `${formatSignedMoney(scenario.netMonthlyChange, state.currencySymbol)} /月`]
        ]}
      />
      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "現金", before: state.cash, after: scenario.cashAfter },
          { label: "不労所得", before: totalPassiveIncome(state), after: scenario.passiveIncomeAfter },
          { label: "支出", before: totalExpenses(state), after: scenario.expensesAfter },
          { label: "毎月の手残り", before: monthlyCashFlow(state), after: scenario.monthlyCashFlowAfter },
          { label: "脱出まで", before: escapeRemaining(state), after: scenario.escapeRemainingAfter }
        ]}
      />
      <Reasons reasons={scenario.reasons} />
    </section>
  );
}

function ScenarioFacts({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="fact-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Reasons({ reasons }: { reasons: string[] }) {
  return (
    <div className="reasons">
      <strong>理由</strong>
      {reasons.map((reason) => (
        <p key={reason}>{reason}</p>
      ))}
    </div>
  );
}

function selectedLoanAmount(
  loanMode: LoanMode,
  paymentAmount: number,
  currentCash: number,
  partialLoanAmount: number,
  manualLoanAmount: number
): number {
  switch (loanMode) {
    case "none":
      return 0;
    case "shortfall":
      return loanNeededForShortfall(Math.max(0, paymentAmount - currentCash));
    case "partial":
      return normalizeBankLoanAmount(partialLoanAmount);
    case "full":
      return normalizeBankLoanAmount(paymentAmount);
    case "manual":
      return normalizeBankLoanAmount(manualLoanAmount);
  }
}

function defaultAssetName(state: FlowProps["state"], kind: CashFlowAssetKind): string {
  const count = cashFlowAssets(state).filter((asset) => asset.kind === kind).length + 1;
  if (kind === "realEstate") return `不動産${count}`;
  if (kind === "business") return `ビジネス${count}`;
  return `資産${count}`;
}
