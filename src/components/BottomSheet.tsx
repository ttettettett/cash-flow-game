import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type BottomSheetProps = {
  title: string;
  icon?: IconName;
  onClose: () => void;
  children: ReactNode;
};

export function BottomSheet({ title, icon, onClose, children }: BottomSheetProps) {
  return (
    <div className="sheet-backdrop" role="presentation">
      <section
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="sheet__header">
          <h2>
            {icon ? <Icon name={icon} /> : null}
            <span>{title}</span>
          </h2>
          <button className="btn btn--ghost" type="button" onClick={onClose} aria-label={`${title}を閉じる`}>
            <Icon name="close" />
            <span>閉じる</span>
          </button>
        </div>
        <div className="sheet__body">{children}</div>
      </section>
    </div>
  );
}
