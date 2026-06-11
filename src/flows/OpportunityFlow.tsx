import { useMemo, useState } from "react";
import { ActionCard } from "../components/ActionCard";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { applyEvent } from "../domain/reducer";
import { annualRoi, cashFlowAssets, cashSafetyMonths, escapeRemaining, loanNeededForShortfall, monthlyCashFlow, totalPassiveIncome } from "../domain/selectors";
import { formatMoney, formatNumber, formatPercent } from "../domain/format";
import type { CashFlowAssetKind, GameEvent } from "../domain/types";
import type { FlowProps } from "./types";

type Mode = "choice" | "cashflow" | "paper";

export function OpportunityFlow({ state, onCommit, onClose }: FlowProps) {
  const [mode, setMode] = useState<Mode>("choice");
  const [kind, setKind] = useState<CashFlowAssetKind>("realEstate");
  const [name, setName] = useState("");
  const [downPayment, setDownPayment] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [loanBalance, setLoanBalance] = useState(0);
  const [useLoan, setUseLoan] = useState(false);
  const [symbol, setSymbol] = useState("");
  const [price, setPrice] = useState(0);
  const [shares, setShares] = useState(0);
  const [dividend, setDividend] = useState(0);

  const assetName = name.trim() || defaultAssetName(state, kind);
  const shortfall = Math.max(0, downPayment - state.cash);
  const neededLoan = loanNeededForShortfall(shortfall);

  const preview = useMemo(() => {
    const event: GameEvent = {
      id: "preview",
      createdAt: new Date().toISOString(),
      type: "BUY_CF_ASSET",
      bankLoanAmount: useLoan ? neededLoan : undefined,
      asset: {
        type: "cashflow",
        kind,
        name: assetName,
        downPayment,
        monthlyCashFlow: monthlyIncome,
        loanBalance
      }
    };
    return applyEvent(state, event);
  }, [assetName, downPayment, kind, loanBalance, monthlyIncome, neededLoan, state, useLoan]);

  if (mode === "choice") {
    return (
      <div className="stack">
        <ActionCard title="毎月入る資産" subtitle="不動産・ビジネス" icon="asset" onClick={() => setMode("cashflow")} />
        <ActionCard title="株・投資信託" subtitle="Marketで売る用" icon="market" onClick={() => setMode("paper")} />
        <button className="btn btn--wide" type="button" onClick={onClose}>
          今回は買わない
        </button>
      </div>
    );
  }

  if (mode === "paper") {
    const total = price * shares;
    return (
      <div className="stack">
        <div className="form-grid">
          <div className="field">
            <label>
              銘柄
              <input value={symbol} onChange={(event) => setSymbol(event.target.value)} placeholder="OK4Uなど" />
            </label>
          </div>
          <NumberInput label="1株の値段" value={price} onChange={setPrice} />
          <NumberInput label="株数" value={shares} onChange={setShares} />
          <NumberInput label="毎月の配当 任意" value={dividend} onChange={setDividend} />
        </div>
        <DeltaTable
          currency={state.currencySymbol}
          rows={[
            { label: "現金", before: state.cash, after: state.cash - total },
            { label: "不労所得", before: totalPassiveIncome(state), after: totalPassiveIncome(state) + dividend },
            { label: "毎月の手残り", before: monthlyCashFlow(state), after: monthlyCashFlow(state) + dividend }
          ]}
        />
        {dividend <= 0 ? <StatusBanner kind="warning">配当がない場合、脱出までの距離は変わりません。</StatusBanner> : null}
        <div className="sheet-actions">
          <button className="btn" type="button" onClick={onClose}>
            やめる
          </button>
          <button
            className="btn btn--primary"
            type="button"
            disabled={price <= 0 || shares <= 0}
            onClick={() => {
              onCommit({
                type: "BUY_PAPER_ASSET",
                asset: {
                  type: "paper",
                  kind: "stock",
                  symbol: symbol.trim() || "株・投資信託",
                  shares,
                  costPerShare: price,
                  monthlyDividend: dividend
                }
              });
              onClose();
            }}
          >
            購入を記録
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="form-grid">
        <div className="field">
          <label>
            種類
            <select value={kind} onChange={(event) => setKind(event.target.value as CashFlowAssetKind)}>
              <option value="realEstate">不動産</option>
              <option value="business">ビジネス</option>
              <option value="other">その他</option>
            </select>
          </label>
        </div>
        <div className="field">
          <label>
            名前 任意
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder={assetName} />
          </label>
        </div>
        <NumberInput label="頭金" value={downPayment} onChange={setDownPayment} />
        <NumberInput label="毎月入るお金" value={monthlyIncome} onChange={setMonthlyIncome} />
        <NumberInput label="ローン残り 任意" value={loanBalance} onChange={setLoanBalance} />
      </div>

      {shortfall > 0 ? (
        <StatusBanner kind="warning">
          不足金額は{formatMoney(shortfall, state.currencySymbol)}です。必要な銀行ローンは
          {formatMoney(neededLoan, state.currencySymbol)}、ローン支払いは毎月
          {formatMoney(neededLoan * 0.1, state.currencySymbol)}増えます。
        </StatusBanner>
      ) : null}

      <label className="card split check-control">
        <span>不足分を銀行ローンで借りる</span>
        <input type="checkbox" checked={useLoan} onChange={(event) => setUseLoan(event.target.checked)} />
      </label>

      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "現金", before: state.cash, after: preview.cash },
          { label: "不労所得", before: totalPassiveIncome(state), after: totalPassiveIncome(preview) },
          { label: "毎月の手残り", before: monthlyCashFlow(state), after: monthlyCashFlow(preview) },
          { label: "脱出まで", before: escapeRemaining(state), after: escapeRemaining(preview) }
        ]}
      />

      <section className="card">
        <p>年間利回り: {formatPercent(annualRoi(monthlyIncome, downPayment))}</p>
        <p>現金の持ち月数: {formatNumber(cashSafetyMonths(preview))}か月</p>
      </section>

      <div className="sheet-actions">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          disabled={downPayment <= 0 && monthlyIncome <= 0}
          onClick={() => {
            onCommit({
              type: "BUY_CF_ASSET",
              bankLoanAmount: useLoan ? neededLoan : undefined,
              asset: {
                type: "cashflow",
                kind,
                name: assetName,
                downPayment,
                monthlyCashFlow: monthlyIncome,
                loanBalance
              }
            });
            onClose();
          }}
        >
          {useLoan ? "ローン込みで記録" : "購入を記録"}
        </button>
      </div>
    </div>
  );
}

function defaultAssetName(state: FlowProps["state"], kind: CashFlowAssetKind): string {
  const count = cashFlowAssets(state).filter((asset) => asset.kind === kind).length + 1;
  if (kind === "realEstate") return `不動産${count}`;
  if (kind === "business") return `ビジネス${count}`;
  return `資産${count}`;
}
