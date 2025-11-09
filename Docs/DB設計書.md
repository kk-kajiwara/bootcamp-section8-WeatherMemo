# DB 設計書（キャラクター天気メモ）

## ER 図 (Mermaid)

```mermaid
erDiagram
    USER ||--o{ MEMO : owns

    USER {
        uuid id PK
        string firebase_uid
        string email
        timestamp created_at
    }

    MEMO {
        uuid id PK
        uuid user_id FK
        string title
        text body
        timestamp created_at
        timestamp updated_at
    }
```

## テーブル定義

### users

- id (uuid, PK)
- firebase_uid (string, unique)
- email (string, unique)
- created_at (timestamp)

### memos

- id (uuid, PK)
- user_id (uuid, FK → users.id)
- title (string)
- body (text)
- created_at (timestamp)
- updated_at (timestamp)
