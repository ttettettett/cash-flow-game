import { useState } from "react";
import { DeltaTable } from "../components/DeltaTable";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import { normalizeBankLoanAmount } from "../domain/rules";
import { bankLoanPayment, monthlyCashFlow } from "../domain/selectors";
import type { FlowProps } from "./types";

const quickAmounts = [1000, 2000, 5000, 10000];

export function BankLoanFlow({ state, onCommit, onClose }: FlowProps) {
  const [amount, setAmount] = useState(1000);
  const normalized = normalizeBankLoanAmount(amount);
  const repayAmount = Math.min(normalized, state.bankLoan, Math.max(0, state.cash));

  if (state.phase === "fastTrack") {
    return <StatusBanner kind="warning">Fast Trackでは銀行ローンは使えません。</StatusBanner>;
  }

  return (
    <div className="stack">
      <section className="stat-grid">
        <div className="stat">
          <span>銀行ローン残り</span>
          <strong>{formatMoney(state.bankLoan, state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>毎月の支払い</span>
          <strong>{formatMoney(bankLoanPayment(state), state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>毎月の手残り</span>
          <strong>{formatMoney(monthlyCashFlow(state), state.currencySymbol)}</strong>
        </div>
      </section>
      <div className="button-row">
        {quickAmounts.map((value) => (
          <button className="btn" type="button" key={value} onClick={() => setAmount(value)}>
            {formatMoney(value, state.currencySymbol)}
          </button>
        ))}
      </div>
      <NumberInput label="手入力" value={amount} onChange={setAmount} step={1000} />
      <p className="muted">1000単位に丸めます: {formatMoney(normalized, state.currencySymbol)}</p>
      <section className="card stack">
        <h3 className="section-title">借りる場合</h3>
        <DeltaTable
          currency={state.currencySymbol}
          rows={[
            { label: "現金", before: state.cash, after: state.cash + normalized },
            { label: "銀行ローン", before: state.bankLoan, after: state.bankLoan + normalized },
            { label: "毎月の手残り", before: monthlyCashFlow(state), after: monthlyCashFlow(state) - normalized * 0.1 }
          ]}
        />
      </section>
      <section className="card stack">
        <h3 className="section-title">返す場合</h3>
        <DeltaTable
          currency={state.currencySymbol}
          rows={[
            { label: "現金", before: state.cash, after: state.cash - repayAmount },
            { label: "銀行ローン", before: state.bankLoan, after: state.bankLoan - repayAmount },
            { label: "毎月の手残り", before: monthlyCashFlow(state), after: monthlyCashFlow(state) + repayAmount * 0.1 }
          ]}
        />
      </section>
      <div className="sheet-actions sheet-actions--wrap">
        <button className="btn" type="button" onClick={onClose}>
          やめる
        </button>
        <button
          className="btn btn--primary"
          type="button"
          disabled={normalized <= 0}
          onClick={() => {
            onCommit({ type: "ADD_BANK_LOAN", amount: normalized });
            onClose();
          }}
        >
          借入を記録
        </button>
        <button
          className="btn"
          type="button"
          disabled={repayAmount <= 0 || state.bankLoan <= 0}
          onClick={() => {
            onCommit({ type: "PAY_BANK_LOAN", amount: repayAmount });
            onClose();
          }}
        >
          返済を記録
        </button>
        <button
          className="btn"
          type="button"
          disabled={state.cash < state.bankLoan || state.bankLoan <= 0}
          onClick={() => {
            onCommit({ type: "PAY_BANK_LOAN", amount: state.bankLoan });
            onClose();
          }}
        >
          全額返す
        </button>
      </div>
    </div>
  );
}
