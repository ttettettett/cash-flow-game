# Requirements

## ゴール

通信なしで動く、キャッシュフロー系ボードゲーム用の財務メモPWAを作る。

## 非ゴール

- AIアドバイス
- 実際の投資助言
- 公式アプリ互換
- 公式カードDB
- 公式カード全文、公式画像、公式ロゴ
- ログイン、同期、分析、外部API通信
- 順番、盤面位置、誰がカードを引いたかの管理

## 主要ユーザー体験

1. 職業カードを写す
2. 止まったマスを押す
3. 投資カードやMarketカードの数字をそのまま入れる
4. 現金で買う場合と銀行ローンを使う場合、または売却後の変化を確認する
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
- Opportunityはカード内容をそのまま入力し、現金購入と銀行ローン購入を別々に比較する
- 現金が足りていても銀行ローン比較を見られる
- Marketは売却可否を判定せず、ユーザーが選んだ資産の売却後変化だけを計算する
- localStorage保存
- JSON export/import
- PWA、iOSホーム画面追加、GitHub Pages公開

## 完了条件

`npm.cmd run typecheck`、`npm.cmd test`、`npm.cmd run build`が成功し、主要操作がスマホ幅で使えること。Marketで売れるかどうかはカードを見てユーザーが判断する。
