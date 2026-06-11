import { useState } from "react";
import { Icon } from "../components/Icon";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { monthlyCashFlow } from "../domain/selectors";
import { replayEvents } from "../domain/reducer";
import type { CurrencyCode, GameEventInput } from "../domain/types";

type SetupScreenProps = {
  onStart: (event: GameEventInput) => void;
  onSample: () => void;
  onLoadStored: () => void;
  hasStoredData: boolean;
  message?: string | null;
};

export function SetupScreen({ onStart, onSample, onLoadStored, hasStoredData, message }: SetupScreenProps) {
  const [playerName, setPlayerName] = useState("");
  const [profession, setProfession] = useState("");
  const [salary, setSalary] = useState(0);
  const [passiveIncomeBase, setPassiveIncomeBase] = useState(0);
  const [baseExpenses, setBaseExpenses] = useState(0);
  const [savings, setSavings] = useState(0);
  const [perChildExpense, setPerChildExpense] = useState(0);
  const [currencySymbol, setCurrencySymbol] = useState<CurrencyCode>("$");

  const preview = replayEvents([
    {
      id: "preview",
      createdAt: new Date().toISOString(),
      type: "INIT_GAME",
      playerName,
      profession,
      salary,
      passiveIncomeBase,
      baseExpenses,
      savings,
      perChildExpense,
      currencySymbol
    }
  ]);

  return (
    <div className="app">
      <div className="app__inner">
        <main className="main">
          <div className="stack">
            {message ? <StatusBanner kind="warning">{message}</StatusBanner> : null}
            <section className="hero-metric">
              <h1 className="section-title">職業カードを入力</h1>
              <p className="metric-note">カードの数字だけ写せば、現金と毎月の手残りを計算します。</p>
            </section>

            <section className="card">
              <div className="form-grid">
                <div className="field">
                  <label>
                    プレイヤー名
                    <input value={playerName} onChange={(event) => setPlayerName(event.target.value)} placeholder="任意" />
                  </label>
                </div>
                <div className="field">
                  <label>
                    職業
                    <input value={profession} onChange={(event) => setProfession(event.target.value)} placeholder="職業カード名" />
                  </label>
                </div>
                <NumberInput label="給料" value={salary} onChange={setSalary} />
                <NumberInput label="不労所得" value={passiveIncomeBase} onChange={setPassiveIncomeBase} />
                <NumberInput label="支出" value={baseExpenses} onChange={setBaseExpenses} />
                <NumberInput label="貯金" value={savings} onChange={setSavings} />
                <NumberInput label="子ども1人の支出" value={perChildExpense} onChange={setPerChildExpense} />
                <div className="field">
                  <label>
                    通貨記号
                    <select value={currencySymbol} onChange={(event) => setCurrencySymbol(event.target.value as CurrencyCode)}>
                      <option value="$">$</option>
                      <option value="¥">¥</option>
                      <option value="€">€</option>
                      <option value="£">£</option>
                    </select>
                  </label>
                </div>
              </div>
            </section>

            <section className="stat-grid">
              <div className="stat">
                <span>毎月の手残り</span>
                <strong>{currencySymbol}{monthlyCashFlow(preview).toLocaleString("en-US")}</strong>
              </div>
              <div className="stat">
                <span>開始時の現金</span>
                <strong>{currencySymbol}{preview.cash.toLocaleString("en-US")}</strong>
              </div>
            </section>

            <div className="stack">
              <button
                className="btn btn--primary btn--wide"
                type="button"
                onClick={() =>
                  onStart({
                    type: "INIT_GAME",
                    playerName,
                    profession,
                    salary,
                    passiveIncomeBase,
                    baseExpenses,
                    savings,
                    perChildExpense,
                    currencySymbol
                  })
                }
              >
                <Icon name="check" />
                ゲーム開始
              </button>
              <div className="button-row">
                <button className="btn" type="button" onClick={onSample}>
                  <Icon name="spark" />
                  サンプルで試す
                </button>
                <button className="btn" type="button" onClick={onLoadStored} disabled={!hasStoredData}>
                  <Icon name="upload" />
                  保存データを読み込む
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
