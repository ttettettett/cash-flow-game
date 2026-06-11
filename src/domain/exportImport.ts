import { createStoredData, migrateStoredData } from "./storage";
import type { GameEvent, StoredData } from "./types";

export function exportEvents(events: GameEvent[]): string {
  return JSON.stringify(createStoredData(events), null, 2);
}

export function parseImportJson(text: string): StoredData {
  try {
    return migrateStoredData(JSON.parse(text));
  } catch (error) {
    const message = error instanceof Error ? error.message : "読み込みに失敗しました。";
    throw new Error(message);
  }
}

export function downloadJson(filename: string, text: string): void {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

