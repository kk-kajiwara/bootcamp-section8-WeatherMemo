# API 設計書（キャラクター天気メモ）

## 認証 API

### POST /auth/verify

- 概要: Firebase ID トークンを検証し、ユーザーを自動作成する
- 認証: Authorization: Bearer <idToken>
- 入力例:

```json
{}
```

- 出力例:

```json
{ "uid": "firebase_uid", "email": "user@example.com" }
```

## 天気 API

### GET /weather/today

- 概要: Open-Meteo から天気を取得し、キャラクター語＋日本語要約を返す
- 出力例:

```json
{
  "pikachu": "ピカピカ！きゅう〜",
  "ja": "（要約：晴れ）"
}
```

## メモ API

### GET /memos

- 概要: 自分のメモ一覧を取得
- 出力例:

```json
[{ "id": 1, "title": "買い物", "body": "りんごを買う" }]
```

### POST /memos

- 概要: 新しいメモを作成
- 入力例:

```json
{ "title": "勉強", "body": "FastAPIを学ぶ" }
```

- 出力例:

```json
{ "id": 2, "title": "勉強", "body": "FastAPIを学ぶ" }
```

### PUT /memos/{id}

- 概要: メモを更新

### DELETE /memos/{id}

- 概要: メモを削除
