import { useState } from "react";
import { Icon } from "../components/Icon";
import { NumberInput } from "../components/NumberInput";
import { StatusBanner } from "../components/StatusBanner";
import { APP_NAME, RULESET_VERSION, SCHEMA_VERSION } from "../domain/constants";
import type { CurrencyCode, GameEventInput, GameState } from "../domain/types";
import { isStandaloneDisplay } from "../pwa/standalone";

type SettingsScreenProps = {
  state: GameState;
  onCommit: (event: GameEventInput) => void;
  onExport: () => void;
  onImportClick: () => void;
  onReset: () => void;
};

export function SettingsScreen({ state, onCommit, onExport, onImportClick, onReset }: SettingsScreenProps) {
  const [playerName, setPlayerName] = useState(state.playerName);
  const [profession, setProfession] = useState(state.profession);
  const [perChildExpense, setPerChildExpense] = useState(state.perChildExpense);
  const [currencySymbol, setCurrencySymbol] = useState<CurrencyCode>(state.currencySymbol);
  const standalone = isStandaloneDisplay();

  return (
    <div className="stack">
      <section className="hero-metric">
        <h2>設定</h2>
        <p className="metric-note">保存データはこの端末のブラウザ内だけに残ります。</p>
      </section>

      <section className="card stack">
        <div className="form-grid">
          <div className="field">
            <label>
              プレイヤー名
              <input value={playerName} onChange={(event) => setPlayerName(event.target.value)} />
            </label>
          </div>
          <div className="field">
            <label>
              職業
              <input value={profession} onChange={(event) => setProfession(event.target.value)} />
            </label>
          </div>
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
        <button
          className="btn btn--primary"
          type="button"
          onClick={() => onCommit({ type: "MANUAL_ADJUSTMENT", playerName, profession, perChildExpense, currencySymbol, note: "設定変更" })}
        >
          <Icon name="check" />
          設定を保存
        </button>
      </section>

      <section className="card stack">
        <h2 className="section-title">データ</h2>
        <div className="button-row">
          <button className="btn" type="button" onClick={onExport}>
            <Icon name="download" />
            <span>書き出す</span>
          </button>
          <button className="btn" type="button" onClick={onImportClick}>
            <Icon name="upload" />
            <span>読み込む</span>
          </button>
          <button className="btn btn--danger" type="button" onClick={onReset}>
            <Icon name="trash" />
            すべて削除
          </button>
        </div>
      </section>

      <StatusBanner kind="warning">
        <strong>ホーム画面に追加</strong>
        <p>iPhoneでは共有ボタンから「ホーム画面に追加」を選ぶと、アプリとして開けます。</p>
        <p>現在の表示: {standalone ? "ホーム画面版" : "Safari/ブラウザ版"}</p>
      </StatusBanner>

      <StatusBanner kind="warning">
        <strong>保存領域について</strong>
        <p>Safari版とホーム画面版で保存先が分かれる場合があります。移すときは書き出してから読み込んでください。</p>
      </StatusBanner>

      <section className="card">
        <p>このアプリは個人用の財務メモツールです。公式アプリではありません。公式カード本文・画像・ロゴは含みません。</p>
        <p className="muted">{APP_NAME} / schema {SCHEMA_VERSION} / rules {RULESET_VERSION}</p>
      </section>
    </div>
  );
}
