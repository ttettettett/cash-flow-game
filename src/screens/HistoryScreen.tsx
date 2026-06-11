import { HistoryList } from "../components/HistoryList";
import { Icon } from "../components/Icon";
import type { GameEvent } from "../domain/types";

type HistoryScreenProps = {
  events: GameEvent[];
  onUndo: () => void;
  onDelete: (eventId: string) => void;
  onExport: () => void;
  onImportClick: () => void;
  onReset: () => void;
};

export function HistoryScreen({ events, onUndo, onDelete, onExport, onImportClick, onReset }: HistoryScreenProps) {
  return (
    <div className="stack">
      <section className="hero-metric">
        <h2>履歴</h2>
        <p className="metric-note">履歴から現在の状態を再計算します。入力ミスはここで消せます。</p>
      </section>
      <div className="button-row">
        <button className="btn" type="button" onClick={onUndo} disabled={events.length <= 1}>
          <Icon name="undo" />
          <span>戻す</span>
        </button>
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
          <span>全リセット</span>
        </button>
      </div>
      <HistoryList events={events} onDelete={onDelete} />
    </div>
  );
}
