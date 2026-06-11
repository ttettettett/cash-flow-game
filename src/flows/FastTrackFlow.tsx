import { useState } from "react";
import { Icon } from "../components/Icon";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import type { FlowProps } from "./types";

type Mode = "day" | "business" | "dream" | "payment";

export function FastTrackFlow({ state, onCommit, onClose }: FlowProps) {
  const [mode, setMode] = useState<Mode>("day");
  const [downPayment, setDownPayment] = useState(0);
  const [incomeIncrease, setIncomeIncrease] = useState(0);
  const [dreamName, setDreamName] = useState("");
  const [dreamCost, setDreamCost] = useState(state.fastTrack?.dreamCost || 0);
  const [payment, setPayment] = useState(0);
  const [memo, setMemo] = useState("");

  if (!state.fastTrack) {
    return <StatusBanner kind="warning">Fast Trackの状態がまだありません。</StatusBanner>;
  }

  return (
    <div className="stack">
      <div className="button-grid" role="tablist" aria-label="ファストトラック操作">
        <button className={`btn ${mode === "day" ? "is-selected" : ""}`} type="button" onClick={() => setMode("day")} aria-pressed={mode === "day"}>
          <Icon name="cash" />
          <span>収入</span>
        </button>
        <button className={`btn ${mode === "business" ? "is-selected" : ""}`} type="button" onClick={() => setMode("business")} aria-pressed={mode === "business"}>
          <Icon name="chart" />
          <span>投資</span>
        </button>
        <button className={`btn ${mode === "dream" ? "is-selected" : ""}`} type="button" onClick={() => setMode("dream")} aria-pressed={mode === "dream"}>
          <Icon name="spark" />
          <span>夢</span>
        </button>
        <button className={`btn ${mode === "payment" ? "is-selected" : ""}`} type="button" onClick={() => setMode("payment")} aria-pressed={mode === "payment"}>
          <Icon name="receipt" />
          <span>支払い</span>
        </button>
      </div>

      {mode === "day" ? (
        <section className="card stack">
          <p>受け取る金額（Cashflow Day）: {formatMoney(state.fastTrack.cashflowDayIncome, state.currencySymbol)}</p>
          <div className="sheet-actions">
            <button className="btn" type="button" onClick={onClose}>
              やめる
            </button>
            <button
              className="btn btn--primary"
              type="button"
              onClick={() => {
                onCommit({ type: "FAST_TRACK_CASHFLOW_DAY" });
                onClose();
              }}
            >
              収入を記録
            </button>
          </div>
        </section>
      ) : null}

      {mode === "business" ? (
        <section className="card stack">
          <NumberInput label="頭金" value={downPayment} onChange={setDownPayment} />
          <NumberInput label="Cashflow Day収入の増加額" value={incomeIncrease} onChange={setIncomeIncrease} />
          <div className="sheet-actions">
            <button className="btn" type="button" onClick={onClose}>
              やめる
            </button>
            <button
              className="btn btn--primary"
              type="button"
              disabled={incomeIncrease <= 0}
              onClick={() => {
                onCommit({ type: "BUY_FAST_TRACK_BUSINESS", downPayment, incomeIncrease });
                onClose();
              }}
            >
              投資を記録
            </button>
          </div>
        </section>
      ) : null}

      {mode === "dream" ? (
        <section className="card stack">
          <div className="field">
            <label>
              夢の名前 任意
              <input value={dreamName} onChange={(event) => setDreamName(event.target.value)} />
            </label>
          </div>
          <NumberInput label="夢の価格" value={dreamCost} onChange={setDreamCost} />
          <div className="sheet-actions">
            <button className="btn" type="button" onClick={onClose}>
              やめる
            </button>
            <button
              className="btn btn--primary"
              type="button"
              disabled={dreamCost <= 0}
              onClick={() => {
                onCommit({ type: "BUY_DREAM", dreamName, price: dreamCost });
                onClose();
              }}
            >
              夢の購入を記録
            </button>
          </div>
        </section>
      ) : null}

      {mode === "payment" ? (
        <section className="card stack">
          <NumberInput label="支払い" value={payment} onChange={setPayment} />
          <div className="field">
            <label>
              メモ 任意
              <input value={memo} onChange={(event) => setMemo(event.target.value)} />
            </label>
          </div>
          <div className="sheet-actions">
            <button className="btn" type="button" onClick={onClose}>
              やめる
            </button>
            <button
              className="btn btn--primary"
              type="button"
              disabled={payment <= 0}
              onClick={() => {
                onCommit({ type: "FAST_TRACK_PAYMENT", amount: payment, memo });
                onClose();
              }}
            >
              支払いを記録
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
