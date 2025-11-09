# app/main.py
from __future__ import annotations

import os
import json
import firebase_admin
from firebase_admin import credentials
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# ルーター
from app.api.weather import router as weather_router
from app.api.memos import router as memos_router

# DB: 起動時にテーブル作成するために import（重要）
from app.db.base_class import Base
from app.db.session import engine
from app.db import models  # noqa: F401  モデルを import してメタデータへ登録

app = FastAPI(title="Pikachu Weather Memo")


# ---------- Firebase Admin 初期化 ----------
def _init_firebase_admin() -> None:
    # 既に初期化済みなら何もしない
    if firebase_admin._apps:  # type: ignore[attr-defined]
        return

    cred_path = os.getenv("FIREBASE_CREDENTIALS")
    if not cred_path or not os.path.exists(cred_path):
        raise RuntimeError(
            f"FIREBASE_CREDENTIALS not found: {cred_path}"
        )

    cred = credentials.Certificate(cred_path)
    firebase_admin.initialize_app(cred)  # type: ignore[call-arg]

    try:
        with open(cred_path, "r", encoding="utf-8") as f:
            pj = json.load(f).get("project_id")
        print("🔥 Firebase Admin initialized for project_id:", pj)
    except Exception:
        pass


_init_firebase_admin()

# ---------- CORS ----------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- 起動時にテーブル自動作成（開発用） ----------
@app.on_event("startup")
def _create_tables_on_startup() -> None:
    try:
        Base.metadata.create_all(bind=engine)
        print("🛠️ DB tables created (if not exists).")
    except Exception as e:
        print("⚠️ DB table creation failed:", e)


# ---------- ルーター登録 ----------
app.include_router(weather_router)
app.include_router(memos_router)


# ---------- ヘルスチェック ----------
@app.get("/health")
def health():
    return {
        "firebase_admin_initialized": bool(firebase_admin._apps),
    }
