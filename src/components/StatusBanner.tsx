import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type StatusBannerProps = {
  kind?: "success" | "warning" | "danger";
  children: ReactNode;
};

const icons: Record<NonNullable<StatusBannerProps["kind"]>, IconName> = {
  success: "check",
  warning: "warning",
  danger: "warning"
};

export function StatusBanner({ kind = "warning", children }: StatusBannerProps) {
  return (
    <div className={`banner banner--${kind}`} role={kind === "danger" ? "alert" : "status"}>
      <span className="banner__icon">
        <Icon name={icons[kind]} />
      </span>
      <div className="banner__body">{children}</div>
    </div>
  );
}
