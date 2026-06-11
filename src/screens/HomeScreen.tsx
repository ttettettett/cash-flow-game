import { ActionCard } from "../components/ActionCard";
import { Icon } from "../components/Icon";
import { HistoryList } from "../components/HistoryList";
import { StatusBanner } from "../components/StatusBanner";
import { formatMoney } from "../domain/format";
import {
  cashSafetyMonths,
  escapeAchieved,
  escapeRemaining,
  monthlyCashFlow,
  totalExpenses,
  totalPassiveIncome
} from "../domain/selectors";
import type { GameEvent, GameEventInput, GameState } from "../domain/types";
import { flowCopy, type FlowCopyName } from "../ui/copy";

export type FlowName = FlowCopyName;

type HomeScreenProps = {
  state: GameState;
  events: GameEvent[];
  onOpenFlow: (flow: FlowName) => void;
  onCommit: (event: GameEventInput) => void;
  onNavigateHistory: () => void;
};

export function HomeScreen({ state, events, onOpenFlow, onCommit, onNavigateHistory }: HomeScreenProps) {
  const passive = totalPassiveIncome(state);
  const expenses = totalExpenses(state);
  const remaining = escapeRemaining(state);
  const progress = expenses > 0 ? Math.min(100, Math.round((passive / expenses) * 100)) : 100;
  const latest = events.filter((event) => event.type !== "INIT_GAME").slice(-1);

  return (
    <div className="stack">
      {escapeAchieved(state) ? (
        <StatusBanner kind="success">
          <strong>ファストトラックへ進めます。</strong>
          <button className="btn btn--primary" type="button" onClick={() => onCommit({ type: "ENTER_FAST_TRACK" })}>
            <Icon name="flag" />
            ファストトラックへ進む
          </button>
        </StatusBanner>
      ) : null}

      <section className="hero-metric">
        <h2>脱出まであと</h2>
        <p className="metric-value">{remaining === 0 ? "達成" : `${formatMoney(remaining, state.currencySymbol)} /月`}</p>
        <p className="metric-note">
          毎月入るお金 {formatMoney(passive, state.currencySymbol)} / 支出 {formatMoney(expenses, state.currencySymbol)}
        </p>
        <div className="progress" aria-label="脱出までの進み具合">
          <span style={{ width: `${progress}%` }} />
        </div>
      </section>

      <section className="stat-grid">
        <div className="stat">
          <span>現金</span>
          <strong>{formatMoney(state.cash, state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>毎月の手残り</span>
          <strong>{formatMoney(monthlyCashFlow(state), state.currencySymbol)}</strong>
        </div>
        <div className="stat">
          <span>現金の持ち月数</span>
          <strong>{cashSafetyMonths(state).toFixed(1)}か月</strong>
        </div>
      </section>

      <section className="card split">
        <span>子ども {state.childCount}人</span>
        <span>Charity 残り{state.charityTurnsRemaining}回</span>
        <span>休み 残り{state.downsizedTurnsRemaining}回</span>
      </section>

      {state.charityTurnsRemaining > 0 || state.downsizedTurnsRemaining > 0 ? (
        <div className="button-row">
          <button className="btn" type="button" onClick={() => onCommit({ type: "DECREMENT_CHARITY" })} disabled={state.charityTurnsRemaining <= 0}>
            <Icon name="heart" />
            Charityを1回減らす
          </button>
          <button className="btn" type="button" onClick={() => onCommit({ type: "DECREMENT_DOWNSIZED" })} disabled={state.downsizedTurnsRemaining <= 0}>
            <Icon name="warning" />
            休みを1回減らす
          </button>
        </div>
      ) : null}

      <section className="stack">
        <h2 className="section-title">止まったマス</h2>
        <p className="muted">止まったマス、または処理したい内容を選んでください。</p>
        <div className="button-grid">
          {(["paycheck", "opportunity", "market", "doodads", "more"] as const).map((flow) => (
            <ActionCard
              key={flow}
              title={flowCopy[flow].title}
              subtitle={flowCopy[flow].subtitle}
              icon={flowCopy[flow].icon}
              onClick={() => onOpenFlow(flow)}
            />
          ))}
        </div>
      </section>

      <section className="stack">
        <div className="split">
          <h2 className="section-title">最新の操作</h2>
          <button className="btn btn--ghost" type="button" onClick={onNavigateHistory}>
            <Icon name="history" />
            すべて見る
          </button>
        </div>
        <HistoryList events={latest} />
      </section>
    </div>
  );
}
