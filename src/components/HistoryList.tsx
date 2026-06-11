import { eventTitle, formatDateTime } from "../domain/format";
import type { GameEvent } from "../domain/types";
import { Icon } from "./Icon";

type HistoryListProps = {
  events: GameEvent[];
  onDelete?: (eventId: string) => void;
};

export function HistoryList({ events, onDelete }: HistoryListProps) {
  if (events.length === 0) {
    return <p className="muted empty-state">履歴はまだありません。</p>;
  }

  return (
    <ul className="history-list">
      {[...events].reverse().map((event) => (
        <li className="history-item" key={event.id}>
          <div className="history-item__top">
            <strong>{eventTitle(event)}</strong>
            <span className="muted">{formatDateTime(event.createdAt)}</span>
          </div>
          <p>{eventSummary(event)}</p>
          {onDelete && event.type !== "INIT_GAME" ? (
            <button className="btn btn--danger" type="button" onClick={() => onDelete(event.id)}>
              <Icon name="trash" />
              <span>この操作を消す</span>
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function eventSummary(event: GameEvent): string {
  switch (event.type) {
    case "INIT_GAME":
      return `${event.profession || "職業未設定"} / ${event.playerName || "プレイヤー未設定"}`;
    case "BUY_CF_ASSET":
      return withEvaluation(event.asset.name || "毎月入る資産", event.evaluation?.label);
    case "BUY_PAPER_ASSET":
      return withEvaluation(`${event.asset.symbol || "銘柄"} ${event.asset.shares}株`, event.evaluation?.label);
    case "SKIP_INVESTMENT":
      return withEvaluation(event.cardName || event.memo || "買わずにメモ", event.evaluation?.label);
    case "SELL_CF_ASSET":
      return `売却価格 ${event.salePrice}`;
    case "SELL_PAPER_ASSET":
      return `${event.shares}株を売却`;
    case "DOODADS":
      return event.memo || `支払い ${event.amount}`;
    case "ADD_BANK_LOAN":
    case "PAY_BANK_LOAN":
      return `${event.amount}`;
    case "MANUAL_ADJUSTMENT":
      return event.note || "手動で修正しました";
    case "BUY_FAST_TRACK_BUSINESS":
      return `頭金 ${event.downPayment} / 収入 +${event.incomeIncrease}`;
    case "BUY_DREAM":
      return `${event.dreamName || "Dream"} ${event.price}`;
    case "FAST_TRACK_PAYMENT":
      return event.memo || `支払い ${event.amount}`;
    default:
      return event.type;
  }
}

function withEvaluation(summary: string, label?: string): string {
  return label ? `${summary} / ${label}` : summary;
}
