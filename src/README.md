# 分離ソース（P1 移行候補）
基準 9cb2d4566add5ca251099f678b891861144df401。23章を個別JSON、問題・記述ケース・メタデータを別JSON、公開HTMLの前後を別ファイルに分離。app/after-course.htmlには従来の描画処理と一部補助教材データ（図表・シラバス索引等）が残る。完全なアプリ/教材分離ではない。
- node scripts/build-app.mjs --check : 公開index.htmlと完全一致を検査
- node scripts/build-app.mjs --write : 分離ソースからindex.htmlを生成（公開変更時のみ）
- node qa/smoke.mjs : 既存回帰検査
現在は移行候補。基準版からJavaScript環境で再結合の文字列完全一致を確認したが、Node実行・ブラウザ・公開確認が未実施。P1で検証完了するまでは現行index.htmlを公開版正本とし、分離ソースを二重編集しない。正式移行後はsrcを編集正本としindex.htmlを生成物とする。学習ID・保存キーは変更しない。
