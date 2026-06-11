# Repository Instructions

This repository is a local-only PWA for a cash-flow style board-game helper named CFメモ.

## Hard Rules

- No external API calls, external CDNs, analytics, external fonts, logins, or server sync.
- Do not include official logos, official card text, official card images, or official card databases.
- React + TypeScript only; keep domain logic in `src/domain`.
- Rule calculations must be pure functions where practical.
- State must be recoverable from the event log.
- Prefer undoable actions.
- If behavior is unclear, do not prioritize looks over correctness.

## UI Rules

- Use short, clear Japanese copy.
- Keep the UI serious and usable as a finance/accounting memo, not a flashy game UI.
- Use mobile width around 390px as the primary reference.
- Inputs must be at least 16px to avoid iOS Safari zoom.
- Tap targets must be at least 44px.
- Support safe-area insets.
- Do not communicate meaning by color alone.

## Required Checks

After changes, run:

```bash
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

