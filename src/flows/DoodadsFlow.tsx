import { useState } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import { loanNeededForShortfall } from "../domain/selectors";
import type { FlowProps } from "./types";

export function DoodadsFlow({ state, onCommit, onClose }: FlowProps) {
  const [amount, setAmount] = useState(0);
  const [memo, setMemo] = useState("");
  const [useLoan, setUseLoan] = useState(false);
  const hundredUnits = Math.round(amount / 100);
  const shortfall = Math.max(0, amount - state.cash);
  const neededLoan = loanNeededForShortfall(shortfall);
  const afterCash = state.cash + (useLoan ? neededLoan : 0) - amount;

  function setHundredUnits(next: number): void {
    setAmount(Math.max(0, Math.min(999, Math.round(next))) * 100);
  }

  return (
    <div className="stack">
      <section className="amount-stepper" aria-label="100単位で金額を選ぶ">
        <button className="btn" type="button" onClick={() => setHundredUnits(hundredUnits - 1)} aria-label="100減らす">
          −
        </button>
        <div className="amount-stepper__value">
          <strong>{hundredUnits} × 100</strong>
          <span>{formatMoney(amount, state.currencySymbol)}</span>
        </div>
        <button className="btn" type="button" onClick={() => setHundredUnits(hundredUnits + 1)} aria-label="100増やす">
          ＋
        </button>
      </section>
      <NumberInput label="金額を直接入力" value={amount} onChange={setAmount} step={100} />
      <div className="field">
        <label>
          メモ 任意
          <input value={memo} onChange={(event) => setMemo(event.target.value)} />
        </label>
      </div>
      {shortfall > 0 ? (
        <StatusBanner kind="warning">
          不足金額は{formatMoney(shortfall, state.currencySymbol)}です。必要な銀行ローンは
          {formatMoney(neededLoan, state.currencySymbol)}です。
        </StatusBanner>
      ) : null}
      <label className="card split check-control">
        <span>銀行ローンで補って支払う</span>
        <input type="checkbox" checked={useLoan} onChange={(event) => setUseLoan(event.target.checked)} />
      </label>
      <DeltaTable currency={state.currencySymbol} rows={[{ label: "現金", before: state.cash, after: afterCash }]} />
      <div className="sheet-actions">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          disabled={amount <= 0}
          onClick={() => {
            onCommit({ type: "DOODADS", amount, memo, bankLoanAmount: useLoan ? neededLoan : undefined });
            onClose();
          }}
        >
          {useLoan ? "ローン込みで記録" : "支払いを記録"}
        </button>
      </div>
    </div>
  );
}
