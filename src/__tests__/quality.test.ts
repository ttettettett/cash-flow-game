import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { flowCopy } from "../ui/copy";

const root = process.cwd();
const mojibakePatterns = [
  0x7e5d,
  0x7e3a,
  0x8b41,
  0x9af1,
  0x8373,
  0x96b1,
  0x870a,
  0x879f,
  0x8c3a,
  0x83a0
].map((code) => new RegExp(String.fromCodePoint(code)));
const targets = ["src", "docs", "scripts", "README.md", "index.html", "vite.config.ts"];
const bannedCopy = [
  [0x81ea, 0x5206, 0x306e, 0x756a],
  [0x6b21, 0x306e, 0x81ea, 0x5206, 0x306e, 0x756a],
  [0x624b, 0x756a],
  [0x30bf, 0x30fc, 0x30f3, 0x958b, 0x59cb, 0x6642],
  [0x4ed6, 0x30d7, 0x30ec, 0x30a4, 0x30e4, 0x30fc],
  [0x8ab0, 0x306e, 0x756a],
  [0x58f2, 0x308c, 0x308b, 0x5019, 0x88dc],
  [0x4d, 0x61, 0x72, 0x6b, 0x65, 0x74, 0x5019, 0x88dc],
  [0x4d, 0x61, 0x72, 0x6b, 0x65, 0x74, 0x7167, 0x5408],
  [0x4d, 0x61, 0x72, 0x6b, 0x65, 0x74, 0x5bfe, 0x8c61],
  [0x58f2, 0x5374, 0x5019, 0x88dc]
].map((item) => (Array.isArray(item) ? String.fromCodePoint(...item) : item));

describe("release quality checks", () => {
  it("keeps Japanese text free from mojibake markers", async () => {
    const files = await collectTextFiles(targets);
    const failures: string[] = [];

    for (const file of files) {
      const text = await readFile(file, "utf8");
      for (const pattern of mojibakePatterns) {
        if (pattern.test(text)) failures.push(`${relative(file)} includes ${pattern}`);
      }
    }

    expect(failures).toEqual([]);
  });

  it("uses concise Japanese labels for the main actions", () => {
    expect(flowCopy.manual.title).toBe("手動で修正");
    expect(flowCopy.paycheck.title).toBe("給料日");
    expect(flowCopy.more.subtitle).toBe("ローン・子ども・設定");
  });

  it("does not include turn or market eligibility wording in UI and docs", async () => {
    const files = await collectTextFiles(targets);
    const failures: string[] = [];

    for (const file of files) {
      const text = await readFile(file, "utf8");
      for (const phrase of bannedCopy) {
        if (text.includes(phrase)) failures.push(`${relative(file)} includes ${phrase}`);
      }
    }

    expect(failures).toEqual([]);
  });

  it("keeps opportunity card input focused on purchasable card types", async () => {
    const text = await readFile(path.join(root, "src", "flows", "OpportunityFlow.tsx"), "utf8");

    expect(text).not.toContain("その他");
    expect(text).not.toContain("買わずにメモ");
  });
});

async function collectTextFiles(targetsToRead: string[]): Promise<string[]> {
  const files: string[] = [];
  for (const target of targetsToRead) {
    const absolute = path.join(root, target);
    const info = await stat(absolute);
    if (info.isDirectory()) await walk(absolute, files);
    else files.push(absolute);
  }
  return files.filter((file) => /\.(css|html|js|md|mjs|ts|tsx)$/.test(file));
}

async function walk(dir: string, files: string[]): Promise<void> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", "chrome-profile"].includes(entry.name)) continue;
    const next = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(next, files);
    else files.push(next);
  }
}

function relative(file: string): string {
  return path.relative(root, file).replaceAll("\\", "/");
}
