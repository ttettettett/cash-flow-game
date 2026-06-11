import { formatMoney } from "../domain/format";
import { cashFlowAssets, investmentLoanBalances, paperAssets } from "../domain/selectors";
import type { GameState } from "../domain/types";

type AssetsScreenProps = {
  state: GameState;
};

export function AssetsScreen({ state }: AssetsScreenProps) {
  const cashflow = cashFlowAssets(state);
  const papers = paperAssets(state);

  return (
    <div className="stack">
      <section className="hero-metric">
        <h2>資産</h2>
        <p className="metric-note">売却と毎月入るお金の確認用です。投資ローンは銀行ローン返済の対象にしません。</p>
      </section>

      <section className="stack">
        <h2 className="section-title">不動産・ビジネス</h2>
        <div className="asset-list">
          {cashflow.length === 0 ? <p className="muted empty-state">まだ記録がありません。</p> : null}
          {cashflow.map((asset) => (
            <article className="asset-item" key={asset.id}>
              <h3>{asset.name}</h3>
              <p className="muted">{asset.kind === "realEstate" ? "不動産" : asset.kind === "business" ? "ビジネス" : "その他"}</p>
              <div className="split">
                <span>毎月</span>
                <strong>{formatMoney(asset.monthlyCashFlow, state.currencySymbol)}</strong>
              </div>
              <div className="split">
                <span>ローン残り</span>
                <strong>{formatMoney(asset.loanBalance || 0, state.currencySymbol)}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="stack">
        <h2 className="section-title">株・投資信託・CD</h2>
        <div className="asset-list">
          {papers.length === 0 ? <p className="muted empty-state">まだ記録がありません。</p> : null}
          {papers.map((asset) => (
            <article className="asset-item" key={asset.id}>
              <h3>{asset.symbol}</h3>
              <div className="split">
                <span>保有数</span>
                <strong>{asset.shares}</strong>
              </div>
              <div className="split">
                <span>毎月配当</span>
                <strong>{formatMoney(asset.monthlyDividend, state.currencySymbol)}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="stat-grid">
        <div className="stat">
          <span>現金</span>
          <strong>{formatMoney(state.cash, state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>銀行ローン</span>
          <strong>{formatMoney(state.bankLoan, state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>投資物件ローン</span>
          <strong>{formatMoney(investmentLoanBalances(state), state.currencySymbol)}</strong>
        </div>
      </section>
    </div>
  );
}
