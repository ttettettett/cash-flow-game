# Codex Setup

## AGENTS.md

リポジトリ全体の禁止事項、UI方針、検証コマンドを定義する。

## .codex/config.toml

サブエージェントの上限と実行時間を設定する。

## .codex/agents

read-only監査用に以下を用意する。

- rules_auditor
- pwa_auditor
- ux_auditor
- qa_auditor

## .agents/skills

ローカルスキルとして以下を用意する。

- cashflow-rules
- offline-pwa-ios
- serious-mobile-ux

## 推奨コマンド

```bash
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

## 監査観点

サブエージェントが使える場合は、実装後にルール、PWA、UX、QAの4観点でread-only監査を行う。使えない場合は同じ観点でセルフチェックする。

