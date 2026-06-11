import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const outDir = path.resolve("public/icons");
await mkdir(outDir, { recursive: true });

function svg(size, maskable = false) {
  const pad = maskable ? Math.round(size * 0.18) : Math.round(size * 0.1);
  const fontSize = Math.round(size * 0.34);
  const radius = Math.round(size * 0.18);
  const stroke = Math.max(4, Math.round(size * 0.024));
  const inner = size - pad * 2;
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${size}" height="${size}" rx="${radius}" fill="#2563EB"/>
    <rect x="${pad}" y="${pad}" width="${inner}" height="${inner}" rx="${Math.round(radius * 0.52)}" fill="#FFFFFF" opacity="0.14"/>
    <path d="M ${pad * 1.25} ${size * 0.34} H ${size - pad * 1.25}" stroke="#DBEAFE" stroke-width="${stroke}" stroke-linecap="round" opacity="0.9"/>
    <path d="M ${pad * 1.25} ${size * 0.66} H ${size - pad * 1.25}" stroke="#DBEAFE" stroke-width="${stroke}" stroke-linecap="round" opacity="0.55"/>
    <path d="M ${pad * 1.45} ${size * 0.73} L ${size * 0.43} ${size * 0.59} L ${size * 0.57} ${size * 0.64} L ${size - pad * 1.45} ${size * 0.47}" stroke="#FFFFFF" stroke-width="${stroke * 1.25}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <text x="50%" y="51%" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="800" fill="#FFFFFF">CF</text>
  </svg>`;
}

const targets = [
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["maskable-512.png", 512, true],
  ["apple-touch-icon.png", 180, false]
];

await Promise.all(
  targets.map(([file, size, maskable]) =>
    sharp(Buffer.from(svg(size, maskable)))
      .png()
      .toFile(path.join(outDir, file))
  )
);

await writeFile(path.join(outDir, "icon.svg"), svg(512), "utf8");
