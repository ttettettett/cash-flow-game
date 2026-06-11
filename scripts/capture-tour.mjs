import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const targetUrl = process.env.TOUR_URL || "http://127.0.0.1:5173";
const outDir = path.resolve("artifacts/browser-tour");
const userDataDir = path.join(outDir, "chrome-profile");
const port = Number(process.env.TOUR_CDP_PORT || 9225);
const viewport = { width: 390, height: 844 };

await mkdir(outDir, { recursive: true });
await rm(userDataDir, { recursive: true, force: true });
await ensureTargetIsReady();

const chromeProc = spawn(
  chrome,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    `--window-size=${viewport.width},${viewport.height}`,
    "--force-device-scale-factor=1",
    "--hide-scrollbars",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank"
  ],
  { stdio: "ignore", windowsHide: true }
);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  return res.json();
}

async function ensureTargetIsReady() {
  try {
    await fetch(targetUrl, { cache: "no-store" });
  } catch {
    throw new Error(`Tour target is not reachable: ${targetUrl}`);
  }
}

async function waitForChrome() {
  for (let i = 0; i < 60; i += 1) {
    try {
      return await fetchJson(`http://127.0.0.1:${port}/json/version`);
    } catch {
      await sleep(250);
    }
  }
  throw new Error("Chrome did not start");
}

function cdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const events = new Map();

  ws.addEventListener("message", (message) => {
    const data = JSON.parse(message.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result || {});
      return;
    }
    if (data.method && events.has(data.method)) {
      for (const fn of events.get(data.method)) fn(data.params || {});
    }
  });

  return new Promise((resolve, reject) => {
    ws.addEventListener("open", () =>
      resolve({
        send(method, params = {}) {
          const callId = ++id;
          ws.send(JSON.stringify({ id: callId, method, params }));
          return new Promise((resolveCall, rejectCall) =>
            pending.set(callId, { resolve: resolveCall, reject: rejectCall })
          );
        },
        on(method, fn) {
          events.set(method, [...(events.get(method) || []), fn]);
        },
        once(method) {
          return new Promise((resolveOnce) => {
            const fn = (params) => {
              events.set(
                method,
                (events.get(method) || []).filter((item) => item !== fn)
              );
              resolveOnce(params);
            };
            events.set(method, [...(events.get(method) || []), fn]);
          });
        },
        close() {
          ws.close();
        }
      })
    );
    ws.addEventListener("error", reject);
  });
}

async function main() {
  await waitForChrome();
  await fetchJson(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(targetUrl)}`, { method: "PUT" }).catch(() =>
    fetchJson(`http://127.0.0.1:${port}/json/new`)
  );
  await sleep(500);

  const pages = await fetchJson(`http://127.0.0.1:${port}/json`);
  const page = pages.find((item) => item.type === "page" && item.url.includes(new URL(targetUrl).port)) || pages.find((item) => item.type === "page");
  const cdp = await cdpClient(page.webSocketDebuggerUrl);
  const browserErrors = [];

  cdp.on("Runtime.exceptionThrown", (params) => {
    browserErrors.push(params.exceptionDetails?.text || "Runtime exception");
  });
  cdp.on("Runtime.consoleAPICalled", (params) => {
    if (params.type === "error") {
      browserErrors.push(params.args?.map((arg) => arg.value || arg.description).filter(Boolean).join(" ") || "console.error");
    }
  });

  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: true
  });
  await cdp.send("Page.navigate", { url: targetUrl });
  await cdp.once("Page.loadEventFired").catch(() => undefined);
  await sleep(700);

  async function evalPage(expression) {
    const result = await cdp.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "Runtime exception");
    return result.result?.value;
  }

  await evalPage(`
(() => {
  const norm = (s) => (s || "").replace(/\\s+/g, " ").trim();
  window.__tour = {
    norm,
    setByLabel(label, value) {
      const labelEl = [...document.querySelectorAll("label")].find((el) => norm(el.textContent).includes(label));
      if (!labelEl) throw new Error("label not found: " + label);
      const input = labelEl.querySelector("input, textarea, select");
      if (!input) throw new Error("input not found: " + label);
      const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : input instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(input, String(value));
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      input.dispatchEvent(new Event("blur", { bubbles: true }));
    },
    clickButton(label) {
      const root = document.querySelector(".sheet") || document;
      const buttons = [...root.querySelectorAll("button")];
      const button = buttons.find((el) => norm(el.textContent) === label) || buttons.find((el) => norm(el.textContent).includes(label));
      if (!button) throw new Error("button not found: " + label);
      button.click();
    },
    clickSheetAction(label) {
      const root = document.querySelector(".sheet-actions") || document.querySelector(".sheet") || document;
      const buttons = [...root.querySelectorAll("button")];
      const button = buttons.find((el) => norm(el.textContent) === label) || buttons.find((el) => norm(el.textContent).includes(label));
      if (!button) throw new Error("action button not found: " + label);
      button.click();
    },
    hasText(label) {
      return norm(document.body.innerText).includes(label);
    },
    scrollTop() {
      window.scrollTo(0, 0);
      const sheet = document.querySelector(".sheet");
      if (sheet) sheet.scrollTop = 0;
    }
  };
})();`);

  let index = 1;
  const shots = [];
  async function expectText(text) {
    const ok = await evalPage(`window.__tour.hasText(${JSON.stringify(text)})`);
    if (!ok) {
      const body = await evalPage("document.body.innerText");
      throw new Error(`expected text not found: ${text}\nVisible text:\n${String(body).slice(0, 2000)}`);
    }
  }
  async function shot(slug, label, expectedText = label) {
    await expectText(expectedText);
    await evalPage("window.__tour.scrollTop()");
    await sleep(350);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true });
    const file = path.join(outDir, `${String(index).padStart(2, "0")}-${slug}.png`);
    await writeFile(file, Buffer.from(data, "base64"));
    shots.push({ file, label });
    index += 1;
  }
  async function click(label) {
    await evalPage(`window.__tour.clickButton(${JSON.stringify(label)})`);
    await sleep(350);
  }
  async function clickAction(label) {
    await evalPage(`window.__tour.clickSheetAction(${JSON.stringify(label)})`);
    await sleep(350);
  }
  async function fill(label, value) {
    await evalPage(`window.__tour.setByLabel(${JSON.stringify(label)}, ${JSON.stringify(value)})`);
    await sleep(120);
  }
  async function closeSheet() {
    await click("閉じる").catch(() => undefined);
  }
  async function moreThen(label) {
    await click("その他");
    await sleep(200);
    await click(label);
  }

  await shot("setup", "初期設定", "職業カードを入力");
  await fill("プレイヤー名", "A");
  await fill("職業", "Engineer");
  await fill("給料", 5000);
  await fill("利息・配当", 500);
  await fill("その他支出", 3000);
  await fill("貯金", 1000);
  await fill("子ども1人の支出", 400);
  await shot("setup-filled", "初期設定 入力後", "毎月の手残り");
  await click("ゲーム開始");
  await shot("home", "ホーム", "脱出まであと");

  await click("給料日");
  await shot("paycheck-flow", "給料日", "受け取る金額");
  await click("受け取る");
  await shot("home-after-paycheck", "給料日後ホーム", "最新の操作");

  await click("投資");
  await shot("opportunity-choice", "投資カード", "投資カードを入力");
  await fill("資産名 任意", "ビジネス1");
  await fill("価格", 10000);
  await fill("頭金", 1000);
  await fill("ローン", 9000);
  await fill("キャッシュフロー", 3500);
  await fill("ROI 任意", 420);
  await shot("opportunity-cashflow", "買う前チェック", "買う前チェック");
  await clickAction("現金で買う");
  await shot("home-escape", "脱出条件達成", "ファストトラックへ進む");

  await click("売却");
  await fill("売却価格", 100000);
  await shot("market-flow", "売却", "この資産を売る");
  await closeSheet();

  await click("支払い");
  await fill("金額を直接入力", 500);
  await fill("メモ 任意", "カード支払い");
  await shot("doodads-flow", "支払い", "支払いを記録");
  await closeSheet();

  await click("その他");
  await shot("more-flow", "その他", "手動で修正");
  await click("銀行ローン");
  await shot("bank-loan-flow", "銀行ローン", "借入を記録");
  await closeSheet();

  await moreThen("子ども");
  await shot("baby-flow", "子ども", "子ども支出");
  await closeSheet();

  await moreThen("リストラ");
  await shot("downsized-flow", "リストラ", "リストラを記録");
  await closeSheet();

  await moreThen("チャリティ");
  await shot("charity-flow", "チャリティ", "寄付を記録");
  await closeSheet();

  await moreThen("手動で修正");
  await fill("現金の増減", 100);
  await shot("manual-adjust-flow", "手動修正", "修正を記録");
  await closeSheet();

  await moreThen("財務サマリー");
  await shot("summary-flow", "財務サマリー", "脱出まであと");
  await closeSheet();

  await click("資産");
  await shot("assets-screen", "資産画面", "投資ローン");
  await click("履歴");
  await shot("history-screen", "履歴画面", "履歴から現在");
  await click("設定");
  await shot("settings-screen", "設定画面", "ホーム画面に追加");

  await click("ホーム");
  await click("ファストトラックへ進む");
  await shot("fast-track-screen", "ファストトラック", "目標まで");
  await click("収入を受け取る");
  await shot("fast-track-flow", "ファストトラック操作", "収入を記録");
  await closeSheet();

  if (browserErrors.length > 0) {
    throw new Error(`Browser errors:\n${browserErrors.join("\n")}`);
  }

  const thumbW = 220;
  const thumbH = 476;
  const labelH = 44;
  const gap = 18;
  const cols = 3;
  const rows = Math.ceil(shots.length / cols);
  const sheetW = cols * thumbW + (cols + 1) * gap;
  const sheetH = rows * (thumbH + labelH) + (rows + 1) * gap;
  const composites = [];

  for (let i = 0; i < shots.length; i += 1) {
    const x = gap + (i % cols) * (thumbW + gap);
    const y = gap + Math.floor(i / cols) * (thumbH + labelH + gap);
    const img = await sharp(shots[i].file).resize(thumbW, thumbH, { fit: "cover", position: "top" }).png().toBuffer();
    const labelSvg = Buffer.from(
      `<svg width="${thumbW}" height="${labelH}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#111827"/><text x="10" y="28" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#fff">${i + 1}. ${escapeXml(shots[i].label)}</text></svg>`
    );
    composites.push({ input: img, left: x, top: y });
    composites.push({ input: labelSvg, left: x, top: y + thumbH });
  }

  const contact = path.join(outDir, "cf-memo-tour-contact-sheet.png");
  await sharp({
    create: { width: sheetW, height: sheetH, channels: 4, background: "#F7F8FA" }
  })
    .composite(composites)
    .png()
    .toFile(contact);

  await writeFile(path.join(outDir, "tour-shots.json"), JSON.stringify({ targetUrl, contact, shots }, null, 2), "utf8");
  cdp.close();
  chromeProc.kill();
  console.log(JSON.stringify({ contact, count: shots.length, shots }, null, 2));
}

function escapeXml(text) {
  return text.replace(/[<>&"']/g, (char) => {
    const map = { "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;", "'": "&apos;" };
    return map[char];
  });
}

try {
  await main();
} catch (error) {
  chromeProc.kill();
  throw error;
}
