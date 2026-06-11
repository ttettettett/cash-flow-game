# Deploy

## GitHub Pages

1. GitHubのSettings → Pagesを開く
2. SourceをGitHub Actionsにする
3. `main`へpushする
4. Actionsが成功すると`dist`が公開される

Project Pages URL:

```text
https://<user>.github.io/<repo>/
```

## VITE_BASE_PATH

Repository Variablesに`VITE_BASE_PATH`があればそれを使う。なければworkflowが以下を自動判定する。

- `<owner>.github.io`なら`/`
- それ以外なら`/<repo>/`

独自ドメインやUser/Organization Pagesでは`/`を使う。

## 代替公開先

Cloudflare Pagesなど静的ホスティングでも公開できる。外部APIやサーバーは不要。

## 公開前チェックリスト

- `npm.cmd run typecheck`
- `npm.cmd test`
- `npm.cmd run build`
- `npm.cmd run preview`
- GitHub Actions成功
- GitHub Pagesで表示
- iPhone Safariで表示
- ホーム画面に追加
- ホーム画面版で起動
- 機内モードで再起動
- データ保存
- JSON export/import
- 公式素材が含まれていない
- APIキーや秘密情報がない

