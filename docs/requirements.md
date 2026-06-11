# Requirements

## ゴール

通信なしで動く、キャッシュフロー系ボードゲーム用の財務メモPWAを作る。

## 非ゴール

- AIアドバイス
- 公式アプリ互換
- 公式カードDB
- ログイン、同期、分析、外部API通信

## 主要ユーザー体験

1. 職業カードを写す
2. 止まったマスを押す
3. カードの数字を入れる
4. 変化を確認する
5. 間違えたら1つ戻す

## 画面一覧

- 初期設定
- ホーム
- 資産
- 履歴
- 設定
- Fast Track

## 主要機能

- event sourcingによる状態再計算
- Pay Check、Opportunity、Market、Doodads、More系操作
- localStorage保存
- JSON export/import
- PWA、iOSホーム画面追加、GitHub Pages公開

## 完了条件

`npm.cmd run typecheck`、`npm.cmd test`、`npm.cmd run build`が成功し、主要操作がスマホ幅で使えること。

