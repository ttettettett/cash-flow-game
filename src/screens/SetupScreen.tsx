import { useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import { monthlyCashFlow, totalExpenses, totalPassiveIncome } from "../domain/selectors";
import { replayEvents } from "../domain/reducer";
import type { CurrencyCode, GameEventInput, ProfessionCard } from "../domain/types";

type SetupScreenProps = {
  onStart: (event: GameEventInput) => void;
  onSample: () => void;
  onLoadStored: () => void;
  hasStoredData: boolean;
  message?: string | null;
};

const emptyProfessionCard: ProfessionCard = {
  income: {
    salary: 0,
    interestDividends: 0,
    realEstateBusiness: 0
  },
  expenses: {
    taxes: 0,
    homeMortgagePayment: 0,
    schoolLoanPayment: 0,
    carLoanPayment: 0,
    creditCardPayment: 0,
    retailPayment: 0,
    otherExpenses: 0,
    perChildExpense: 0
  },
  assets: {
    savings: 0,
    stocksFundsCds: 0,
    realEstateBusiness: 0
  },
  liabilities: {
    homeMortgage: 0,
    schoolLoans: 0,
    carLoans: 0,
    creditCardDebt: 0,
    retailDebt: 0
  }
};

export function SetupScreen({ onStart, onSample, onLoadStored, hasStoredData, message }: SetupScreenProps) {
  const [playerName, setPlayerName] = useState("");
  const [profession, setProfession] = useState("");
  const [professionCard, setProfessionCard] = useState<ProfessionCard>(emptyProfessionCard);
  const [currencySymbol, setCurrencySymbol] = useState<CurrencyCode>("$");

  const salary = professionCard.income.salary;
  const passiveIncomeBase = professionCard.income.interestDividends + professionCard.income.realEstateBusiness;
  const baseExpenses =
    professionCard.expenses.taxes +
    professionCard.expenses.homeMortgagePayment +
    professionCard.expenses.schoolLoanPayment +
    professionCard.expenses.carLoanPayment +
    professionCard.expenses.creditCardPayment +
    professionCard.expenses.retailPayment +
    professionCard.expenses.otherExpenses;
  const savings = professionCard.assets.savings;
  const perChildExpense = professionCard.expenses.perChildExpense;

  const initEvent = {
    type: "INIT_GAME",
    playerName,
    profession,
    salary,
    passiveIncomeBase,
    baseExpenses,
    savings,
    perChildExpense,
    professionCard,
    currencySymbol
  } satisfies GameEventInput;

  const preview = useMemo(
    () =>
      replayEvents([
        {
          ...initEvent,
          id: "preview",
          createdAt: new Date().toISOString()
        }
      ]),
    [baseExpenses, currencySymbol, passiveIncomeBase, perChildExpense, playerName, profession, professionCard, salary, savings]
  );

  function setIncome<K extends keyof ProfessionCard["income"]>(key: K, value: number): void {
    setProfessionCard((current) => ({ ...current, income: { ...current.income, [key]: value } }));
  }

  function setExpense<K extends keyof ProfessionCard["expenses"]>(key: K, value: number): void {
    setProfessionCard((current) => ({ ...current, expenses: { ...current.expenses, [key]: value } }));
  }

  function setAsset<K extends keyof ProfessionCard["assets"]>(key: K, value: number): void {
    setProfessionCard((current) => ({ ...current, assets: { ...current.assets, [key]: value } }));
  }

  function setLiability<K extends keyof ProfessionCard["liabilities"]>(key: K, value: number): void {
    setProfessionCard((current) => ({ ...current, liabilities: { ...current.liabilities, [key]: value } }));
  }

  return (
    <div className="app">
      <div className="app__inner">
        <main className="main">
          <div className="stack">
            {message ? <StatusBanner kind="warning">{message}</StatusBanner> : null}
            <section className="hero-metric">
              <h1 className="section-title">職業カードを入力</h1>
              <p className="metric-note">カードの数字を写すと、開始時の現金と毎月の手残りを計算します。</p>
            </section>

            <section className="card stack">
              <h2 className="section-title">基本</h2>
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

            <section className="card stack">
              <h2 className="section-title">収入</h2>
              <div className="form-grid">
                <NumberInput label="給料" value={professionCard.income.salary} onChange={(value) => setIncome("salary", value)} />
                <NumberInput
                  label="利息・配当"
                  value={professionCard.income.interestDividends}
                  onChange={(value) => setIncome("interestDividends", value)}
                />
                <NumberInput
                  label="不動産/ビジネス収入"
                  value={professionCard.income.realEstateBusiness}
                  onChange={(value) => setIncome("realEstateBusiness", value)}
                />
              </div>
            </section>

            <section className="card stack">
              <h2 className="section-title">支出</h2>
              <div className="form-grid">
                <NumberInput label="税金" value={professionCard.expenses.taxes} onChange={(value) => setExpense("taxes", value)} />
                <NumberInput
                  label="住宅ローン支払い"
                  value={professionCard.expenses.homeMortgagePayment}
                  onChange={(value) => setExpense("homeMortgagePayment", value)}
                />
                <NumberInput
                  label="教育ローン支払い"
                  value={professionCard.expenses.schoolLoanPayment}
                  onChange={(value) => setExpense("schoolLoanPayment", value)}
                />
                <NumberInput
                  label="自動車ローン支払い"
                  value={professionCard.expenses.carLoanPayment}
                  onChange={(value) => setExpense("carLoanPayment", value)}
                />
                <NumberInput
                  label="クレジットカード支払い"
                  value={professionCard.expenses.creditCardPayment}
                  onChange={(value) => setExpense("creditCardPayment", value)}
                />
                <NumberInput
                  label="小売ローン支払い"
                  value={professionCard.expenses.retailPayment}
                  onChange={(value) => setExpense("retailPayment", value)}
                />
                <NumberInput
                  label="その他支出"
                  value={professionCard.expenses.otherExpenses}
                  onChange={(value) => setExpense("otherExpenses", value)}
                />
                <NumberInput
                  label="子ども1人の支出"
                  value={professionCard.expenses.perChildExpense}
                  onChange={(value) => setExpense("perChildExpense", value)}
                />
              </div>
            </section>

            <section className="card stack">
              <h2 className="section-title">資産・負債</h2>
              <div className="form-grid">
                <NumberInput label="貯金" value={professionCard.assets.savings} onChange={(value) => setAsset("savings", value)} />
                <NumberInput
                  label="株/投資信託/CD"
                  value={professionCard.assets.stocksFundsCds}
                  onChange={(value) => setAsset("stocksFundsCds", value)}
                />
                <NumberInput
                  label="不動産/ビジネス資産"
                  value={professionCard.assets.realEstateBusiness}
                  onChange={(value) => setAsset("realEstateBusiness", value)}
                />
                <NumberInput
                  label="住宅ローン残高"
                  value={professionCard.liabilities.homeMortgage}
                  onChange={(value) => setLiability("homeMortgage", value)}
                />
                <NumberInput
                  label="教育ローン残高"
                  value={professionCard.liabilities.schoolLoans}
                  onChange={(value) => setLiability("schoolLoans", value)}
                />
                <NumberInput
                  label="自動車ローン残高"
                  value={professionCard.liabilities.carLoans}
                  onChange={(value) => setLiability("carLoans", value)}
                />
                <NumberInput
                  label="クレジットカード残高"
                  value={professionCard.liabilities.creditCardDebt}
                  onChange={(value) => setLiability("creditCardDebt", value)}
                />
                <NumberInput
                  label="小売ローン残高"
                  value={professionCard.liabilities.retailDebt}
                  onChange={(value) => setLiability("retailDebt", value)}
                />
              </div>
            </section>

            <section className="stat-grid">
              <div className="stat">
                <span>毎月の手残り</span>
                <strong>{formatMoney(monthlyCashFlow(preview), currencySymbol)}</strong>
              </div>
              <div className="stat">
                <span>開始時の現金</span>
                <strong>{formatMoney(preview.cash, currencySymbol)}</strong>
              </div>
              <div className="stat">
                <span>毎月入るお金</span>
                <strong>{formatMoney(totalPassiveIncome(preview), currencySymbol)}</strong>
              </div>
              <div className="stat">
                <span>支出合計</span>
                <strong>{formatMoney(totalExpenses(preview), currencySymbol)}</strong>
              </div>
            </section>

            <div className="stack">
              <button className="btn btn--primary btn--wide" type="button" onClick={() => onStart(initEvent)}>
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
