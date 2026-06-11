import { DeltaTable } from "../components/DeltaTable";
import { RULES } from "../domain/constants";
import { formatMoney } from "../domain/format";
import { totalIncome } from "../domain/selectors";
import type { FlowProps } from "./types";

export function CharityFlow({ state, onCommit, onClose }: FlowProps) {
  const income = totalIncome(state);
  const donation = Math.round(income * RULES.charityTotalIncomeRate);

  return (
    <div className="stack">
      <section className="card">
        <p>総収入: {formatMoney(income, state.currencySymbol)}</p>
        <p>寄付額: {formatMoney(donation, state.currencySymbol)}</p>
        <p className="muted">効果: 次の{RULES.charityTurns}回、サイコロ2個。アプリはサイコロ自体は管理しません。</p>
      </section>
      <DeltaTable currency={state.currencySymbol} rows={[{ label: "現金", before: state.cash, after: state.cash - donation }]} />
      <div className="sheet-actions">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          onClick={() => {
            onCommit({ type: "CHARITY" });
            onClose();
          }}
        >
          寄付を記録
        </button>
      </div>
    </div>
  );
}
