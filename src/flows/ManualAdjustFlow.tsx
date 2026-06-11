import { useState } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { RULES } from "../domain/constants";
import { normalizeBankLoanAmount } from "../domain/rules";
import type { FlowProps } from "./types";

export function ManualAdjustFlow({ state, onCommit, onClose }: FlowProps) {
  const [cashDelta, setCashDelta] = useState(0);
  const [salary, setSalary] = useState(state.salary);
  const [passiveIncomeBase, setPassiveIncomeBase] = useState(state.passiveIncomeBase);
  const [baseExpenses, setBaseExpenses] = useState(state.baseExpenses);
  const [bankLoan, setBankLoan] = useState(state.bankLoan);
  const [bankruptcyTurnsRemaining, setBankruptcyTurnsRemaining] = useState(state.bankruptcyTurnsRemaining);
  const [note, setNote] = useState("");
  const normalizedBankLoan = normalizeBankLoanAmount(bankLoan);
  const normalizedChildCount = Math.min(RULES.maxChildren, Math.max(0, state.childCount));

  return (
    <div className="stack">
      <StatusBanner kind="warning">
        入力ミスや端数調整に使います。修正内容は履歴に残ります。
      </StatusBanner>
      <div className="form-grid">
        <NumberInput label="現金の増減" value={cashDelta} onChange={setCashDelta} min={-9999999} />
        <NumberInput label="給料" value={salary} onChange={setSalary} />
        <NumberInput label="不労所得" value={passiveIncomeBase} onChange={setPassiveIncomeBase} />
        <NumberInput label="支出" value={baseExpenses} onChange={setBaseExpenses} />
        <NumberInput label="銀行ローン残り" value={bankLoan} onChange={setBankLoan} />
        <NumberInput label="破産休み 残り" value={bankruptcyTurnsRemaining} onChange={setBankruptcyTurnsRemaining} />
      </div>
      <div className="field">
        <label>
          メモ 任意
          <input value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
      </div>
      <DeltaTable
        currency={state.currencySymbol}
        rows={[
          { label: "現金", before: state.cash, after: state.cash + cashDelta },
          { label: "給料", before: state.salary, after: salary },
          { label: "不労所得", before: state.passiveIncomeBase, after: passiveIncomeBase },
          { label: "支出", before: state.baseExpenses, after: baseExpenses },
          { label: "銀行ローン", before: state.bankLoan, after: normalizedBankLoan }
        ]}
      />
      <div className="sheet-actions">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          onClick={() => {
            onCommit({
              type: "MANUAL_ADJUSTMENT",
              cashDelta,
              salary,
              passiveIncomeBase,
              baseExpenses,
              bankLoan: normalizedBankLoan,
              childCount: normalizedChildCount,
              bankruptcyTurnsRemaining,
              note: note || "手動修正"
            });
            onClose();
          }}
        >
          修正を記録
        </button>
      </div>
    </div>
  );
}
