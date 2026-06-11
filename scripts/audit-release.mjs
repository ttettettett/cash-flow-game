import { access, readFile, stat } from "node:fs/promises";
import path from "node:path";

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
const textTargets = ["src", "docs", "scripts", "README.md", "index.html", "vite.config.ts", ".env.example"];
const appTargets = ["src", "public", "index.html", "vite.config.ts"];
const externalPatterns = [
  { name: "fetch", pattern: /\bfetch\s*\(/ },
  { name: "XMLHttpRequest", pattern: /\bXMLHttpRequest\b/ },
  { name: "sendBeacon", pattern: /\bsendBeacon\s*\(/ },
  { name: "external URL", pattern: /https?:\/\/(?!(127\.0\.0\.1|localhost|www\.w3\.org\/2000\/svg))/ },
  { name: "web font", pattern: /fonts\.(googleapis|gstatic)\.com|@font-face/ }
];

const requiredFiles = [
  "public/icons/icon.svg",
  "public/icons/icon-192.png",
  "public/icons/icon-512.png",
  "public/icons/maskable-512.png",
  "public/icons/apple-touch-icon.png",
  "index.html",
  "vite.config.ts"
];

async function exists(file) {
  try {
    await access(path.join(root, file));
    return true;
  } catch {
    return false;
  }
}

async function collectFiles(targets) {
  const files = [];
  for (const target of targets) {
    const absolute = path.join(root, target);
    if (!(await exists(target))) continue;
    const info = await stat(absolute);
    if (info.isDirectory()) {
      await walk(absolute, files);
    } else {
      files.push(absolute);
    }
  }
  return files.filter((file) => /\.(css|html|js|json|md|mjs|svg|toml|ts|tsx|txt)$/.test(file));
}

async function walk(dir, files) {
  const { readdir } = await import("node:fs/promises");
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", "chrome-profile"].includes(entry.name)) continue;
    const next = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(next, files);
    else files.push(next);
  }
}

function rel(file) {
  return path.relative(root, file).replaceAll("\\", "/");
}

const failures = [];

for (const file of await collectFiles(textTargets)) {
  const text = await readFile(file, "utf8");
  for (const pattern of mojibakePatterns) {
    if (pattern.test(text)) failures.push(`${rel(file)}: mojibake marker ${pattern}`);
  }
}

for (const file of await collectFiles(appTargets)) {
  const text = await readFile(file, "utf8");
  for (const item of externalPatterns) {
    if (item.pattern.test(text)) failures.push(`${rel(file)}: possible external dependency (${item.name})`);
  }
}

for (const file of requiredFiles) {
  if (!(await exists(file))) failures.push(`${file}: required PWA file is missing`);
}

const index = await readFile(path.join(root, "index.html"), "utf8");
for (const required of ["viewport-fit=cover", "apple-mobile-web-app-capable", "apple-touch-icon"]) {
  if (!index.includes(required)) failures.push(`index.html: missing ${required}`);
}

const viteConfig = await readFile(path.join(root, "vite.config.ts"), "utf8");
for (const required of ["start_url: \".\"", "scope: \".\"", "display: \"standalone\"", "purpose: \"maskable\""]) {
  if (!viteConfig.includes(required)) failures.push(`vite.config.ts: missing ${required}`);
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("release audit passed");
