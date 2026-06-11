import { useState } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import { loanNeededForShortfall } from "../domain/selectors";
import type { FlowProps } from "./types";

const quickAmounts = [100, 500, 1000, 2000, 5000];

export function DoodadsFlow({ state, onCommit, onClose }: FlowProps) {
  const [amount, setAmount] = useState(0);
  const [memo, setMemo] = useState("");
  const [useLoan, setUseLoan] = useState(false);
  const shortfall = Math.max(0, amount - state.cash);
  const neededLoan = loanNeededForShortfall(shortfall);
  const afterCash = state.cash + (useLoan ? neededLoan : 0) - amount;

  return (
    <div className="stack">
      <div className="button-row">
        {quickAmounts.map((value) => (
          <button className="btn" type="button" key={value} onClick={() => setAmount(value)}>
            {formatMoney(value, state.currencySymbol)}
          </button>
        ))}
      </div>
      <NumberInput label="金額" value={amount} onChange={setAmount} />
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
