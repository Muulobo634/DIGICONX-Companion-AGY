# DIGICONX-Companion (TOKYO DIGICONX 2027)

TOKYO DIGICONX 2027（2027年1月13日〜15日）の来場者向け個人用コンパニオンWebアプリです。
スマートフォン片手操作での会場利用を重視し、出展者検索・訪問管理・事前調査メモ・面談記録・質問管理・5段階評価・活動の振り返り・JSONバックアップ/復元を、アカウント登録不要・外部送信なしで利用できます。

## Windows での起動手順

Node.js（v20以上推奨）をインストール後、コマンドプロンプトまたは PowerShell でプロジェクトフォルダーへ移動して以下を実行してください。

```bash
npm install
npm run dev
```

表示されたローカルURL（例: `http://localhost:5173/`）をブラウザーで開きます。

## テスト・ビルドコマンド

```bash
npm test       # Vitest によるロジック単体テスト
npm run lint   # Oxlint による静的解析
npm run build  # TypeScript 型チェック + 本番用ビルド (dist/)
```

## データについて

- `public/data/exhibitors.json` / `public/data/exhibitors.schema.json`：出展者マスタ（初期57社＋2026年12月公式一次情報確認済み2社＝計59社、スキーマ準拠）
- `public/data/latest-info.json`：2026年12月17日〜18日時点の公式開催概要（有明GYM-EX・開催時間・アクセス）、確認済み小間番号（7社分）、注目ステージ・体験企画・Tokyo Social Innovation Tech Award 2026ノミネート一覧
- ユーザーの記録（お気に入り、訪問済み、メモ、質問と回答、独自質問、評価）はブラウザー内の `localStorage`（キー: `digiconx2027:userState:v1`）にのみ自動保存されます。
- 「データ管理」タブからいつでも JSON バックアップの保存と復元が行えます。
