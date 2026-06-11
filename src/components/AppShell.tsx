import type { ReactNode } from "react";
import type { Phase } from "../domain/types";
import { navCopy } from "../ui/copy";
import { Icon } from "./Icon";

export type ScreenName = "home" | "assets" | "history" | "settings";

type AppShellProps = {
  title: string;
  subtitle?: string;
  screen: ScreenName;
  phase: Phase;
  canUndo: boolean;
  onUndo: () => void;
  onNavigate: (screen: ScreenName) => void;
  children: ReactNode;
};

const navItems = navCopy as ReadonlyArray<{ key: ScreenName; label: string; icon: Parameters<typeof Icon>[0]["name"] }>;

export function AppShell({ title, subtitle, screen, phase, canUndo, onUndo, onNavigate, children }: AppShellProps) {
  return (
    <div className="app">
      <div className="app__inner">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle || (phase === "fastTrack" ? "ファストトラック" : "ラットレース")}</p>
          </div>
          <button className="btn btn--ghost" type="button" onClick={onUndo} disabled={!canUndo} aria-label="1つ戻す">
            <Icon name="undo" />
            <span>戻す</span>
          </button>
        </header>
        <main className="main">{children}</main>
        <nav className="bottom-nav" aria-label="メイン">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`nav-button ${screen === item.key ? "is-active" : ""}`}
              type="button"
              onClick={() => onNavigate(item.key)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
