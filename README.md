# CFメモ

CFメモは、キャッシュフロー系ボードゲーム中に紙の財務諸表の代わりとして使う、通信なしのローカルPWAです。

このアプリは公式アプリではありません。公式カード本文、公式カード画像、公式カードDB、公式ロゴは含みません。

## できること

- 職業カードの収入、支払い、資産、負債を写してゲームを開始
- 現金、毎月の手残り、不労所得、支出、脱出までを表示
- Pay Check、Opportunity、Market、Doodads、銀行ローン、Baby、Downsized、Charityを記録
- Opportunityは価格、頭金、ローン、キャッシュフロー、ROIなどを入力し、現金で買う場合と銀行ローンで買う場合を比較
- Marketは保有資産から売るものを選び、売却後の変化だけを計算
- Fast Trackへ移行し、Cashflow Day、ビジネス投資、Dream購入を記録
- 1つ戻す、履歴から操作削除
- localStorage保存
- JSON export/import
- iOSホーム画面追加とオフライン起動

## ローカル開発

```bash
npm.cmd install
npm.cmd run dev
```

## 検証

```bash
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

## GitHub Pages公開

GitHub PagesのSourceを「GitHub Actions」に設定してください。`main`へpushすると`.github/workflows/deploy.yml`が検証後に`dist`を公開します。

公開後に更新してください:

https://<user>.github.io/<repo>/

Project Pagesでは`VITE_BASE_PATH`を`/<repo>/`にします。Repository Variablesに`VITE_BASE_PATH`があればそれを優先します。

## iOSホーム画面追加

iPhone Safariで開き、共有ボタンから「ホーム画面に追加」を選びます。Safari版とホーム画面版で保存領域が分かれる場合があるため、端末移行や表示方式変更の前にJSONを書き出してください。

## 既知の制限

- 順番、盤面位置、誰がカードを引いたかは管理しません。
- Marketで売れるかどうかはカードを見てユーザーが判断します。
- 投資の判定はゲーム内の計算補助であり、実際の投資助言ではありません。
- 破産処理は完全自動ではなく、手動修正・資産売却・休み設定で対応します。
- サイコロは管理しません。Charityの残り回数だけ記録します。
- データ同期はありません。保存は端末内localStorageだけです。
