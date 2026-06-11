import { DeltaTable } from "../components/DeltaTable";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import { monthlyCashFlow } from "../domain/selectors";
import type { FlowProps } from "./types";

export function PaycheckFlow({ state, onCommit, onClose }: FlowProps) {
  const flow = monthlyCashFlow(state);
  const afterCash = state.cash + flow;
  const isBankruptcyRisk = flow < 0 && afterCash < 0;

  return (
    <div className="stack">
      {isBankruptcyRisk ? (
        <StatusBanner kind="danger">
          現金が不足します。資産売却、銀行ローン、または金額修正で調整してください。
        </StatusBanner>
      ) : null}
      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "現金", before: state.cash, after: afterCash },
          { label: "毎月の手残り", before: flow, after: flow }
        ]}
      />
      <p className="muted">受け取る金額: {formatMoney(flow, state.currencySymbol)}</p>
      <div className="sheet-actions">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          onClick={() => {
            onCommit({ type: "PAYCHECK" });
            onClose();
          }}
        >
          受け取る
        </button>
      </div>
    </div>
  );
}
