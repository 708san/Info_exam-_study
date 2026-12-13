# PDF学習室（開発版）
Node.js 22、npm、tar、Python 3で再現する。同一オリジンのPDF.js 6.5.438をビルド時に取得。npmパッケージのSHA-512整合性とバージョンを確認し、ライセンス、CMap、標準フォント等を同梱する。npmのネットワーク取得は利用者のPDF登録前の開発環境だけで行う。
```sh
node scripts/setup-pdfjs.mjs
node scripts/build-reader-offline.mjs
node qa/make-reader-fixture.mjs
node qa/make-large-reader-fixture.mjs
npm install --no-save --ignore-scripts @playwright/test@1.56.1
npx playwright install --with-deps chromium webkit
npx playwright test --config=playwright.reader.config.mjs
```
テスト対象は自作の合成PDFのみ。実機Safariとは別。最新版は2026-12-13時点のnpm公開情報で確認。古い版への自動フォールバック禁止。公開時に依存監査、CSP、通信、iPhone実機を追加確認。CDNの実行コードを読み込まない。実際の個人教材・学習記録はコミットしない。

## オフライン学習
初回は通信環境のある場所でPDF学習室を開き「オフライン学習を準備」を押す。公開コードと補足教材のみをCache Storageに保存。PDF本体・学習記録はIndexedDBのまま。ホーム画面追加用の専用manifestを利用する。ブラウザによる保存領域削除は防げないため記録バックアップを推奨。旧アプリのオフライン機能は別管理。公開前に実機検査する。

## 連続閲覧と学習パネル
連続スクロールと幅合わせが既定。125〜300%拡大、近傍最大5枚描画。目次・補足・メモ・復習などは読書位置を維持したまま学習パネルで操作する（新規版の検査完了後公開）。目次はPDFに含まれるしおり、補足は独自教材の候補であり内容網羅を保証しない。
