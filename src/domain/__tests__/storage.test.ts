import { beforeEach, describe, expect, it } from "vitest";
import { parseImportJson, exportEvents } from "../exportImport";
import { sampleEvents } from "../fixtures";
import { clearStoredData, loadStoredData, migrateStoredData, saveStoredData } from "../storage";
import { STORAGE_KEY } from "../constants";

describe("storage and import/export", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("roundtrips exported events", () => {
    const exported = exportEvents(sampleEvents);
    const parsed = parseImportJson(exported);
    expect(parsed.events).toHaveLength(sampleEvents.length);
    expect(parsed.snapshot?.phase).toBe("ratRace");
  });

  it("saves and loads localStorage data", () => {
    saveStoredData(sampleEvents);
    const loaded = loadStoredData();
    expect(loaded?.events[0].type).toBe("INIT_GAME");
  });

  it("clears localStorage data", () => {
    saveStoredData(sampleEvents);
    clearStoredData();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("rejects malformed event arrays", () => {
    expect(() => migrateStoredData({ schemaVersion: 1, updatedAt: "now", events: [{ type: "INIT_GAME" }] })).toThrow(
      /形式/
    );
  });

  it("rejects invalid json imports safely", () => {
    expect(() => parseImportJson("{bad json")).toThrow();
    expect(() => parseImportJson(JSON.stringify({ events: [{ id: "x", createdAt: "now", type: "NOPE" }] }))).toThrow(
      /内容/
    );
  });
});

