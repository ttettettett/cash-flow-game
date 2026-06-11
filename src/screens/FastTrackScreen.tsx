import { ActionCard } from "../components/ActionCard";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import { fastTrackGoalRemaining } from "../domain/selectors";
import type { GameState } from "../domain/types";
import type { FlowName } from "./HomeScreen";
import { flowCopy } from "../ui/copy";

type FastTrackScreenProps = {
  state: GameState;
  onOpenFlow: (flow: FlowName) => void;
};

export function FastTrackScreen({ state, onOpenFlow }: FastTrackScreenProps) {
  const fastTrack = state.fastTrack;
  if (!fastTrack) {
    return <StatusBanner kind="warning">Fast Trackの状態がまだありません。</StatusBanner>;
  }

  return (
    <div className="stack">
      {fastTrack.won ? (
        <StatusBanner kind="success">
          <strong>勝利条件を満たしました。</strong>
          <p>夢の購入、またはCashflow Day収入が目標に届いています。</p>
        </StatusBanner>
      ) : null}

      <section className="hero-metric">
        <h2>ファストトラック</h2>
        <p className="metric-value">{formatMoney(state.cash, state.currencySymbol)}</p>
        <p className="metric-note">現金</p>
      </section>

      <section className="stat-grid">
        <div className="stat">
          <span>収入（Cashflow Day）</span>
          <strong>{formatMoney(fastTrack.cashflowDayIncome, state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>目標まで</span>
          <strong>{formatMoney(fastTrackGoalRemaining(state), state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>夢（Dream）</span>
          <strong>{fastTrack.dreamPurchased ? "購入済み" : "未購入"}</strong>
        </div>
      </section>

      <section className="button-grid">
        <ActionCard title="収入を受け取る" subtitle="Cashflow Day" icon="cash" onClick={() => onOpenFlow("fastTrack")} />
        <ActionCard title="ビジネス投資" subtitle="収入を増やす" icon="chart" onClick={() => onOpenFlow("fastTrack")} />
        <ActionCard title="夢を買う" subtitle="Dream" icon="spark" onClick={() => onOpenFlow("fastTrack")} />
        <ActionCard title="支払い" subtitle="現金を減らす" icon={flowCopy.doodads.icon} onClick={() => onOpenFlow("fastTrack")} />
      </section>
    </div>
  );
}
