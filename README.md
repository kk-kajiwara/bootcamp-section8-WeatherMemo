# 🌤️ キャラクター天気メモ（FastAPI + Next.js/TS + Firebase Auth）

## 🧩 画像について

このプロジェクト内のキャラクター画像は、学習目的で生成 AI によって作成されたものです。  
著作権で保護された作品の二次利用や商用利用を意図するものではありません。  
本リポジトリは学習目的でのみ使用し、商用利用・再配布は行いません。
課題要件（MUST /
非機能）を満たすために、**セキュリティ／テスト／ログ／Linter &
Formatter** を明文化。\
機能ごとの縦割り分担で 2 人チームが 3
日で完走する計画（バッファ込み）を提示。\
キャラクター語は「ピカピカ......（要約：〇〇〇〇）」形式で、キャラクター語の直後に日本語要約を必ず併記します。

---

## 📌 背景

JS/TS 以外のサーバー技術を学ぶ目的で **Python FastAPI** を採用。外部
API（Open-Meteo）から現在の天気を取得し、キャラクター語＋日本語要約で表示。\
ユーザーごとの **メモ CRUD** を **PostgreSQL** で実装。認証は **Firebase
Authentication**、サーバーは **Firebase ID トークン検証のみ**（独自 JWT
は発行しない）。

---

## 🎯 目的

- FastAPI による外部 API 連携と RDB CRUD の実践\
- Firebase Auth による認証／認可フローの実装\
- 機能ごとの縦割り分担で 4 日スプリントを完走（品質も担保）

---

## 🛠 機能一覧（MVP）

- **認証/認可**
  - Firebase Auth (Email/Password) → Client で ID トークン取得 →
    Server で verify_id_token\
  - `firebase_uid / email` でユーザーを自動プロビジョニング\
- **天気表示**
  - Open-Meteo → キャラクター語に変換 → 「（要約：...）」
    を直後に併記して返却\
- **メモ CRUD**
  - 自分のメモのみ一覧/作成/更新/削除（常に
    `WHERE user_id = current_user.id` 条件を付与）

---

## 💻 技術スタック

- **Frontend**: Next.js (App Router) + TypeScript + Firebase Web SDK\
- **Backend**: FastAPI, SQLAlchemy, Pydantic, Firebase Admin SDK\
- **DB**: PostgreSQL\
- **Infra**: Docker / Docker Compose（backend + db）\
- **Auth**: Firebase Authentication（ID トークン）\
- **Test**: pytest（ユニット/統合）／Playwright or 手動 E2E\
- **Linter / Formatter**
  - Frontend: ESLint + Prettier\
  - Backend: Ruff（lint）+ Black（format）（推奨）

---

# 📅 3.5 日 × 2 人 スケジュール（縦割りフルスタック版・FastAPI）

## Day 1 — Weather 最小スライス × 2 本

**共通**

- API 契約（I/O 形式・エラー形式 `{code,message,details?}`）合意
- 命名規約合意（30 分）

| 人    | Slice 内容                            | 具体タスク                                                                                                                                                                                                                                           |
| ----- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** | Slice A1：/weather/today v0           | Docker 起動 → FastAPI で `/weather/today` 仮実装（Open-Meteo 直 or モック） → CORS 設定 → 統一エラー形式 `{code,message}` → レスポンス `{summaryPika, summaryJa}` → pytest ユニットテスト → Next `/weather` ページ簡易 UI 表示 → Playwright 1 ケース |
| **B** | Slice B1：擬似ログイン＋ Weather 表示 | Firebase Web SDK 導入 → 擬似ログイン UI（匿名 or メールリンク） → FastAPI にモック API `/weather/mock` 実装 → `/weather` ページ（吹き出し UI 仮）接続 → トースト通知導入 → pytest ＋ Playwright 1 ケース                                             |

✅ 成果物

- A/B それぞれが **API〜UI まで 1 本を通す経験**
- エラー形式・命名規約を README に追記

---

## Day 2 — Auth 実配線スライス × 2 本

| 人    | Slice 内容                             | 具体タスク                                                                                                                                                             |
| ----- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** | Slice A2：verify_id_token パス         | Firebase Admin SDK（Python）初期化 → `verify_id_token` ミドルウェア実装 → ユーザー自動作成（firebase_uid 保存） → `/weather/today` を署名済みリクエストで確認 → pytest |
| **B** | Slice B2：ID トークン付き API 呼び出し | API ラッパに ID トークン自動付与 → 未ログインガード → ログイン/ログアウト UI 整備 → 失敗時トースト通知 → Playwright 1〜2 ケース                                        |

✅ 成果物

- 双方とも **署名付きリクエストが通る縦割り体験**
- README：Auth・環境変数手順を追記

---

## Day 3 — Memo CRUD 最小スライス × 2 本

| 人    | Slice 内容                     | 具体タスク                                                                                                                                                                                                                   |
| ----- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** | Slice A3：/memos CREATE+LIST   | SQLAlchemy + Alembic で `memos` テーブル追加 → `POST /memos`（所有者=認証ユーザー） → `GET /memos?mine=1` 実装 → 所有者チェック → pytest（200/401/404） → Next `/memos` ページ簡易 UI（一覧＋作成フォーム）接続 → Playwright |
| **B** | Slice B3：/memos UPDATE/DELETE | FastAPI で `PUT /memos/:id`, `DELETE /memos/:id` 実装（owner チェック必須） → pytest（200/401/404） → Next `/memos` ページに更新/削除 UI（Feature Flag で制御） → Playwright 2〜3 ケース                                     |

✅ 成果物

- Memo CRUD（作成/一覧/更新/削除）の縦割り体験をそれぞれが担当
- 更新/削除 UI は未完成ならフラグ下で提出可

---

## Day 3.5 — 仕上げ & デモ（午前）

| 人    | Slice 内容                    | 具体タスク                                                                                                                                                                       |
| ----- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** | Slice A4：品質仕上げ          | 全 API のエラー形式統一 → PII マスキング → INFO ログ整理 → pytest 拡充（Weather+Auth+Memo 通し） → 全体通しテスト → スクショ/GIF 撮影                                            |
| **B** | Slice B4：UI 仕上げ＆デモ準備 | 吹き出し UI 仕上げ（キャラクター語＋要約） → Guard/トースト導線整理 → E2E 通し（認証 →Weather→Memo 作成） → README 最終化（セットアップ・Auth・API 例） → デモ用操作シナリオ準備 |

✅ 成果物

- 通しデモ（録画/GIF 付き）が動作
- 提出用 README 完成

---

# 🔑 ポイント

- **毎日 2 本の Slice を A/B で担当** → 2 人とも **API→DB→UI→ テストまで縦割り**で習得できる
- **Python FastAPI + PostgreSQL** をベースにするので **MUST（JS/TS 以外のサーバ技術）もクリア**
- Feature Flag で未完成 UI を隠して進行を止めない

---

## 🧹 Linter & Formatter（導入手順）

### Frontend（ESLint + Prettier）

```jsonc
// package.json
{
  "scripts": {
    "lint": "next lint",
    "format": "prettier --write ."
  }
}
```

`.prettierrc`

```json
{ "singleQuote": true, "semi": false, "trailingComma": "es5" }
```

### Backend（Ruff + Black）

`pyproject.toml`

```toml
[tool.black]
line-length = 100

[tool.ruff]
line-length = 100
target-version = "py311"
select = ["E","F","I","UP"]
ignore = []
```

コマンド:

```bash
pip install -U ruff black
ruff check backend/app backend/tests
black backend
```

---

## 🔐 セキュリティ方針（明文化）

- **XSS**: 危険な HTML を描画しない（`dangerouslySetInnerHTML`
  不使用）、メモ本文はプレーンテキスト\
- **SQL Injection**: SQLAlchemy ORM ＋バインドパラメータ、生 SQL 禁止\
- **CORS**: 開発 `http://localhost:3000` のみ、本番は固定ドメイン\
- **認証ヘッダ**: `Authorization: Bearer <idToken>` 必須、検証失敗は
  401\
- **ログ**: 本番は INFO 以上、トークン/メールなど PII は伏字、JSON
  構造化推奨

---

## 🧪 テスト戦略

- **pytest（単体/統合）**
  - `/weather/today`: 200 / 外部 API 失敗 → 500\
  - `/memos`: CRUD 200 / 401 / 404\
  - `docker compose exec backend pytest -q`\
- **E2E**
  - Playwright（`frontend/tests/e2e.spec.ts`）: `E2E_EMAIL` /
    `E2E_PASSWORD` 未設定なら skip\
  - 手動: `E2E_MANUAL_CHECKLIST.md`（スクショ貼付欄あり）

---

## 📝 ログ方針

- 環境変数

  - `LOG_LEVEL=info`（開発は debug 可）\
  - `LOG_JSON=true`（構造化ログ）\

- Uvicorn 起動例

  ```bash
  uvicorn app.main:app --host 0.0.0.0 --port 4000 --log-level ${LOG_LEVEL:-info}
  ```

- 実装例: `backend/app/logging_config.py`（PII マスキング
  Filter）、`middlewares.py`（センシティブヘッダ伏字）

---

## ✅ MVP 完了チェック

- [ ] Firebase で登録/ログイン → ID トークン取得\
- [ ] `/weather/today` が キャラクター語＋（要約：...） を返却\
- [ ] `/memos CRUD`（自分のメモのみ）\
- [ ] エラー統一 `{code,message,details?}`\
- [ ] pytest 緑（weather 200/500、memos 200/401/404）\
- [ ] E2E 証跡（Playwright か手動チェックリスト＋スクショ）\
- [ ] 本番 INFO 以上、PII マスキング 有効\
- [ ] Linter/Formatter（Front: ESLint/Prettier、Back: Ruff/Black）実行
      OK

---

## ⚠️ 開発時の注意点

- `secrets/firebase_sa.json` は絶対に Git 管理しない\
- `.env` 更新時は `.env.example` も更新\
- `feature/*` ブランチ運用・小 PR 主義（一覧 → 作成 → 更新/削除）\
- 未完成機能はフラグで隠して先にマージ

---

## 📏 開発ルール

- **コミット規約**: `feat/fix/docs/style/refactor/test/chore` を必ず
  prefix とする\
- **PR 運用**: 小 PR 主義。レビュー → main にマージ。\
- **API エラー形式**: `{code, message, details?}` に統一\
- **ドキュメント**: 設計書／README 更新は必ず PR 経由で差分管理\
- **レビュー**: 全員が最低 1 回レビューすること。\
- **Lint/Format**: CI or pre-commit hook で必ず実行すること。

## 📂 プロジェクトディレクトリ構成

```text
# =================================
# 📂 プロジェクトディレクトリ構成（解説付き）
#
# pikachu-weather-memo/               # プロジェクトのルート
# ├─ .gitignore                       # Gitで無視するファイル（node_modules, venv, .envなど）
# ├─ README.md                        # 提出用 README（最終版、起動手順や要件をまとめる）
# ├─ docs/                            # 設計書やドキュメント類（課題の必須要件）
# │  ├─ API設計書.md                  # APIのI/O形式・エンドポイント一覧
# │  ├─ DB設計書.md                   # テーブル定義、制約など
# │  ├─ ER図.md                       # ER図（テーブル間リレーションの図解）
# │  ├─ シーケンス図.md               # 処理の流れを表したシーケンス図
# │  ├─ セキュリティ方針.md           # XSS/SQLi/CORS/ログ方針のまとめ
# │  ├─ テストシナリオ.md             # 統合/E2Eテストの台本
# │  └─ 環境変数仕様.md               # .env に定義するキーと説明
# ├─ apps/                            # 実際のアプリケーションコード（frontend / backend）
# │  ├─ frontend/                     # Next.js + TypeScript (フロントエンド)
# │  │  ├─ app/                       # App Router配下のページ (/weather, /memos)
# │  │  ├─ src/
# │  │  │  ├─ lib/                    # APIクライアント（IDトークン付与ラッパなど）
# │  │  │  ├─ components/             # UIコンポーネント（吹き出しUI、トースト等）
# │  │  │  └─ hooks/                  # React Hooks（AuthやAPI用）
# │  │  ├─ tests/                     # Playwright E2Eテスト
# │  │  ├─ public/                    # 静的ファイル
# │  │  ├─ package.json               # frontend用依存関係
# │  │  ├─ tsconfig.json              # TypeScript設定
# │  │  ├─ .eslintrc.cjs              # Linter設定
# │  │  ├─ .prettierrc                # Formatter設定
# │  │  └─ Dockerfile                 # （任意）frontendをDocker化する場合
# │  └─ backend/                      # FastAPI + SQLAlchemy (バックエンド)
# │     ├─ app/
# │     │  ├─ main.py                 # エントリーポイント
# │     │  ├─ api/                    # ルータ群
# │     │  │  ├─ auth.py              # /auth/verify
# │     │  │  ├─ weather.py           # /weather/today
# │     │  │  └─ memos.py             # /memos CRUD
# │     │  ├─ core/                   # 基盤的な処理
# │     │  │  ├─ security.py          # Firebase verify_id_token, PIIマスク
# │     │  │  ├─ config.py            # 環境変数読み込み
# │     │  │  └─ logging_config.py    # JSONログ・INFOレベル設定
# │     │  ├─ db/                     # DB関連
# │     │  │  ├─ session.py           # DBセッション管理
# │     │  │  ├─ models.py            # SQLAlchemyモデル定義
# │     │  │  └─ migrations/          # Alembicマイグレーション
# │     │  ├─ schemas/                # Pydanticスキーマ（リクエスト/レスポンス）
# │     │  ├─ services/               # Open-Meteo呼び出しや変換処理
# │     │  └─ middlewares.py          # CORS, Authミドルウェア
# │     ├─ tests/                     # pytestによる単体/統合テスト
# │     ├─ pyproject.toml             # Python依存管理 & Linter設定
# │     ├─ alembic.ini                # Alembic設定
# │     ├─ requirements.txt           # Python依存パッケージ
# │     └─ Dockerfile                 # backend用Dockerfile
# ├─ infra/                           # インフラ関連（Docker/DB/Nginxなど）
# │  ├─ docker-compose.yml            # db / backend / (frontend) を起動する設定
# │  ├─ db/
# │  │  └─ init.sql                   # 初期化スクリプト（必要なら）
# │  └─ nginx/                        # 本番デプロイ時に利用するリバプロ設定（任意）
# ├─ .env.example                     # 環境変数サンプル（Git管理用）
# ├─ package.json                     # ルートで共通スクリプト管理（lint/test/dev）
# └─ Makefile                         # docker-compose up/down/test を簡単にするショートカット
# =================================

```
