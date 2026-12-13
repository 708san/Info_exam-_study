# カリキュラム・監査台帳
inventory.json: 基準コミットの教材棚卸し（全件未監査）。coverage.json: 既存小分類との対応候補。officialItems は公式原典から独立抽出した項目だけを登録する。各項目に id, sourceVersion, page, category, paraphrasedObjective, requiredLevel, unitCandidates, evidence, status を持たせる。status=pass はQUALITY_STANDARD.mdに従う。原典の用語例も含めるが、説明文章の大量転載は避ける。全ページの抽出・再照合まで分母は未確定。旧マップにない項目も追加し、候補リンクだけで合格にしない。
issues.json: 構造的課題と個別監査指摘の正本。個別指摘には対象ID・根拠・重大度・修正・再検証を追記。全数監査は未実施。

2026-12-13: officialItems に初回抽出の到達目標、keywords に用語単位の候補を登録。lexical-review-queue.json は表記検索で見つからない候補。用語があることもないことも教育品質の合否を確定しない。各用語のrequiredLevelは初回暫定値、後日個別評価する。
