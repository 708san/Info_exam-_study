# PDF.jsの配置（開発用）
このブランチのPDF学習画面は同一オリジンのPDF.jsを利用する。第三者CDNのJavaScriptに購入者限定PDFやメモを渡さない。下記は再現手順（未実行）。4.10.38は暫定固定版であり、公開前にサポート状況・脆弱性・iOS互換性を確認する。
```sh
npm install --prefix /tmp/ap-pdfjs --no-save --ignore-scripts pdfjs-dist@4.10.38
mkdir -p reader/vendor
cp /tmp/ap-pdfjs/node_modules/pdfjs-dist/legacy/build/{pdf.mjs,pdf.worker.mjs} reader/vendor/
cp -R /tmp/ap-pdfjs/node_modules/pdfjs-dist/{cmaps,standard_fonts,LICENSE} reader/vendor/
python3 -m http.server 8000
```
http://localhost:8000/reader/ で合成PDFを用いて試験する。ローカルHTTPはlocalhostを使用（Web Crypto）。配布前に依存ファイルのバージョン・ハッシュ・ライセンスを固定。購入者PDFはこのディレクトリにもコミットしない。
