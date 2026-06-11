import type { IconName } from "../components/Icon";

export const navCopy = [
  { key: "home", label: "ホーム", icon: "home" },
  { key: "assets", label: "資産", icon: "asset" },
  { key: "history", label: "履歴", icon: "history" },
  { key: "settings", label: "設定", icon: "settings" }
] as const satisfies ReadonlyArray<{ key: string; label: string; icon: IconName }>;

export const flowCopy = {
  paycheck: {
    title: "給料日",
    subtitle: "Pay Check",
    sheetTitle: "給料日",
    icon: "cash"
  },
  opportunity: {
    title: "投資",
    subtitle: "Opportunity",
    sheetTitle: "投資",
    icon: "chart"
  },
  market: {
    title: "売却",
    subtitle: "Market",
    sheetTitle: "売却",
    icon: "market"
  },
  doodads: {
    title: "支払い",
    subtitle: "Doodads",
    sheetTitle: "支払い",
    icon: "receipt"
  },
  more: {
    title: "その他",
    subtitle: "ローン・子ども・設定",
    sheetTitle: "その他",
    icon: "menu"
  },
  bankLoan: {
    title: "銀行ローン",
    subtitle: "借りる・返す",
    sheetTitle: "銀行ローン",
    icon: "bank"
  },
  baby: {
    title: "子ども",
    subtitle: "Baby",
    sheetTitle: "子ども",
    icon: "baby"
  },
  downsized: {
    title: "リストラ",
    subtitle: "Downsized",
    sheetTitle: "リストラ",
    icon: "warning"
  },
  charity: {
    title: "チャリティ",
    subtitle: "Charity",
    sheetTitle: "チャリティ",
    icon: "heart"
  },
  manual: {
    title: "手動で修正",
    subtitle: "入力ミス・端数調整",
    sheetTitle: "手動で修正",
    icon: "edit"
  },
  summary: {
    title: "財務サマリー",
    subtitle: "収入・支出・資産",
    sheetTitle: "財務サマリー",
    icon: "archive"
  },
  fastTrack: {
    title: "ファストトラック",
    subtitle: "Fast Track",
    sheetTitle: "ファストトラック",
    icon: "flag"
  }
} as const satisfies Record<
  string,
  { title: string; subtitle: string; sheetTitle: string; icon: IconName }
>;

export type FlowCopyName = keyof typeof flowCopy;
