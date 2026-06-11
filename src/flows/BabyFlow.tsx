import { DeltaTable } from "../components/DeltaTable";
import { StatusBanner } from "../components/StatusBanner";
import { RULES } from "../domain/constants";
import { escapeRemaining, monthlyCashFlow, totalExpenses } from "../domain/selectors";
import type { FlowProps } from "./types";

export function BabyFlow({ state, onCommit, onClose }: FlowProps) {
  const afterCount = Math.min(RULES.maxChildren, state.childCount + 1);
  const expenseIncrease = afterCount > state.childCount ? state.perChildExpense : 0;

  return (
    <div className="stack">
      {state.childCount >= RULES.maxChildren ? (
        <StatusBanner kind="warning">子どもは最大{RULES.maxChildren}人までです。</StatusBanner>
      ) : null}
      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "子ども支出", before: totalExpenses(state), after: totalExpenses(state) + expenseIncrease },
          { label: "毎月の手残り", before: monthlyCashFlow(state), after: monthlyCashFlow(state) - expenseIncrease },
          { label: "脱出まで", before: escapeRemaining(state), after: escapeRemaining(state) + expenseIncrease }
        ]}
      />
      <div className="sheet-actions">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          disabled={state.childCount >= RULES.maxChildren}
          onClick={() => {
            onCommit({ type: "BABY" });
            onClose();
          }}
        >
          追加を記録
        </button>
      </div>
    </div>
  );
}
