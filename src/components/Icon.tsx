import type { SVGProps } from "react";

export type IconName =
  | "archive"
  | "asset"
  | "baby"
  | "bank"
  | "cash"
  | "chart"
  | "check"
  | "close"
  | "download"
  | "edit"
  | "flag"
  | "heart"
  | "history"
  | "home"
  | "market"
  | "menu"
  | "receipt"
  | "settings"
  | "spark"
  | "trash"
  | "undo"
  | "upload"
  | "wallet"
  | "warning";

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
  title?: string;
};

export function Icon({ name, size = 20, title, className = "", ...props }: IconProps) {
  return (
    <svg
      className={`icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {iconPath(name)}
    </svg>
  );
}

function iconPath(name: IconName) {
  switch (name) {
    case "archive":
      return (
        <>
          <path d="M4 7h16" />
          <path d="M5 7l1 13h12l1-13" />
          <path d="M8 7V4h8v3" />
          <path d="M10 12h4" />
        </>
      );
    case "asset":
      return (
        <>
          <path d="M4 20V8" />
          <path d="M10 20V4" />
          <path d="M16 20v-9" />
          <path d="M22 20H2" />
        </>
      );
    case "baby":
      return (
        <>
          <circle cx="12" cy="8" r="3" />
          <path d="M7 21v-2a5 5 0 0 1 10 0v2" />
          <path d="M9.5 8h.01" />
          <path d="M14.5 8h.01" />
        </>
      );
    case "bank":
      return (
        <>
          <path d="M3 10h18" />
          <path d="M5 10v8" />
          <path d="M9 10v8" />
          <path d="M15 10v8" />
          <path d="M19 10v8" />
          <path d="M3 18h18" />
          <path d="M12 3l9 5H3l9-5z" />
        </>
      );
    case "cash":
      return (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <circle cx="12" cy="12" r="3" />
          <path d="M6 9v.01" />
          <path d="M18 15v.01" />
        </>
      );
    case "chart":
      return (
        <>
          <path d="M3 3v18h18" />
          <path d="M7 15l4-4 3 3 5-7" />
        </>
      );
    case "check":
      return <path d="M20 6L9 17l-5-5" />;
    case "close":
      return (
        <>
          <path d="M18 6L6 18" />
          <path d="M6 6l12 12" />
        </>
      );
    case "download":
      return (
        <>
          <path d="M12 3v12" />
          <path d="M7 10l5 5 5-5" />
          <path d="M5 21h14" />
        </>
      );
    case "edit":
      return (
        <>
          <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
          <path d="M14 7l3 3" />
        </>
      );
    case "flag":
      return (
        <>
          <path d="M5 21V4" />
          <path d="M5 4h12l-2 5 2 5H5" />
        </>
      );
    case "heart":
      return <path d="M20.5 8.5c0 5-8.5 10.5-8.5 10.5S3.5 13.5 3.5 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8.5 2.5z" />;
    case "history":
      return (
        <>
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 4v6h6" />
          <path d="M12 7v5l3 2" />
        </>
      );
    case "home":
      return (
        <>
          <path d="M3 11l9-8 9 8" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-6h4v6" />
        </>
      );
    case "market":
      return (
        <>
          <path d="M4 18l6-6 4 4 6-8" />
          <path d="M16 8h4v4" />
        </>
      );
    case "menu":
      return (
        <>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </>
      );
    case "receipt":
      return (
        <>
          <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
          <path d="M9 8h6" />
          <path d="M9 12h6" />
          <path d="M9 16h4" />
        </>
      );
    case "settings":
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a7 7 0 0 0-1.8-1L14.4 3h-4.8l-.3 3.1a7 7 0 0 0-1.8 1l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 1.8 1l.3 3.1h4.8l.3-3.1a7 7 0 0 0 1.8-1l2.4 1 2-3.4-2-1.5c.1-.3.1-.7.1-1z" />
        </>
      );
    case "spark":
      return (
        <>
          <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" />
          <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
        </>
      );
    case "trash":
      return (
        <>
          <path d="M4 7h16" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M6 7l1 14h10l1-14" />
          <path d="M9 7V4h6v3" />
        </>
      );
    case "undo":
      return (
        <>
          <path d="M9 14l-5-5 5-5" />
          <path d="M4 9h10a6 6 0 1 1 0 12h-4" />
        </>
      );
    case "upload":
      return (
        <>
          <path d="M12 21V9" />
          <path d="M7 14l5-5 5 5" />
          <path d="M5 3h14" />
        </>
      );
    case "wallet":
      return (
        <>
          <path d="M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h12" />
          <path d="M16 13h5" />
        </>
      );
    case "warning":
      return (
        <>
          <path d="M12 3l10 18H2L12 3z" />
          <path d="M12 9v5" />
          <path d="M12 17h.01" />
        </>
      );
  }
}
