# 🗺️ ER 図（キャラクター天気メモ）

本プロジェクトの最小 MVP における **ユーザー** と **メモ** の ER 図です。README/DB 設計書と一致しています。

## Mermaid ER

> GitHub / Mermaid 対応エディタで可視化できます。

```mermaid
erDiagram
    USERS ||--o{ MEMOS : owns

    USERS {
        uuid id PK "内部ID（アプリ主キー）"
        string firebase_uid UK "Firebase UID（必須・一意）"
        string email UK "メールアドレス（必須・一意）"
        timestamp created_at "作成日時（DB既定 now()）"
    }

    MEMOS {
        uuid id PK "メモID"
        uuid user_id FK "USERS.id への外部キー（必須）"
        string title "タイトル（1〜120文字目安）"
        text body "本文（プレーンテキスト）"
        timestamp created_at "作成日時（DB既定 now()）"
        timestamp updated_at "更新日時（DBトリガ or アプリ側で更新）"
    }
```

## 関連と制約

- **USERS 1 : N MEMOS**（ユーザーは複数のメモを所有）
- `MEMOS.user_id` は `USERS.id` への外部キー（ON DELETE CASCADE 推奨）
- 一意制約：`USERS.firebase_uid`、`USERS.email`
- 推奨インデックス：
  - `MEMOS(user_id, created_at DESC)` … ユーザー別の最新一覧を高速化
  - `USERS(firebase_uid)` … 認証後のユーザー特定を高速化

## カーディナリティと NULL 許可

- `MEMOS.user_id`：**NOT NULL**（所有者必須）
- `MEMOS.title`：**NOT NULL**（空タイトル禁止を推奨）
- `MEMOS.body`：NULL 可（必要に応じて NOT NULL に変更可）

## データ型ガイド（PostgreSQL）

- `uuid`：`gen_random_uuid()` 生成（`pgcrypto` もしくは `uuid-ossp`）
- `timestamp`：タイムゾーン付きなら `timestamptz` を推奨
- 文字列：`email` は 254 文字程度を上限に、`title` は 120〜160 目安

## 参考 DDL（例）

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid text NOT NULL UNIQUE,
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE memos (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title varchar(160) NOT NULL,
  body text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_memos_user_created_at ON memos (user_id, created_at DESC);
CREATE INDEX idx_users_firebase_uid ON users (firebase_uid);
```
