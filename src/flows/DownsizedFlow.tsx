import { useState } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { StatusBanner } from "../components/StatusBanner";
import { RULES } from "../domain/constants";
import { formatMoney } from "../domain/format";
import { loanNeededForShortfall, totalExpenses } from "../domain/selectors";
import type { FlowProps } from "./types";

export function DownsizedFlow({ state, onCommit, onClose }: FlowProps) {
  const [useLoan, setUseLoan] = useState(false);
  const payment = totalExpenses(state);
  const shortfall = Math.max(0, payment - state.cash);
  const neededLoan = loanNeededForShortfall(shortfall);
  const afterCash = state.cash + (useLoan ? neededLoan : 0) - payment;

  return (
    <div className="stack">
      <StatusBanner kind="warning">
        支払額は現在の支出1か月分です。休みは{RULES.downsizedTurns}回、Charity効果は終了します。
      </StatusBanner>
      {shortfall > 0 ? (
        <StatusBanner kind="warning">不足分に必要な銀行ローンは{formatMoney(neededLoan, state.currencySymbol)}です。</StatusBanner>
      ) : null}
      <label className="card split check-control">
        <span>不足分を銀行ローンで借りる</span>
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
          onClick={() => {
            onCommit({ type: "DOWNSIZED", bankLoanAmount: useLoan ? neededLoan : undefined });
            onClose();
          }}
        >
          リストラを記録
        </button>
      </div>
    </div>
  );
}
