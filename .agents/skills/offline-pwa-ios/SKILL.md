---
name: offline-pwa-ios
description: iOSホーム画面追加、GitHub Pages、PWA、manifest、Service Worker、offline-firstを実装・監査する時に使う。
---

- Vite base pathに注意
- GitHub Pages Project Pagesでは/<repo>/配下で動く必要がある
- VITE_BASE_PATHで切り替える
- vite-plugin-pwaを優先
- manifestは相対start_url/scope
- apple-mobile-web-app-capable、apple-touch-icon、viewport-fit=cover
- safe-area inset対応
- standalone判定
- Safari版とホーム画面版で保存領域が分かれる可能性があるためJSON export/import必須

