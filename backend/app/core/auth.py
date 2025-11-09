# app/core/auth.py  — フルコード
from __future__ import annotations

from fastapi import HTTPException, Security, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.status import HTTP_401_UNAUTHORIZED
from sqlalchemy.orm import Session
from firebase_admin import auth as firebase_auth

from app.db.session import get_db
from app.services.user_service import get_or_create_user_by_firebase_uid

# Swagger に “Bearer 認証” を載せるための宣言
bearer_scheme = HTTPBearer(auto_error=False)

def verify_id_token_and_get_user(
    credentials: HTTPAuthorizationCredentials = Security(bearer_scheme),
    db: Session = Depends(get_db),
):
    """
    正常なら DB 上の user を返す。失敗なら 401。
    Security(HTTPBearer) を使うことで、OpenAPI に securitySchemes が載り、
    Swagger UI の右上に Authorize ボタンが表示される。
    """
    if credentials is None or not credentials.scheme:
        raise HTTPException(status_code=HTTP_401_UNAUTHORIZED, detail="Authorization header missing")

    token = credentials.credentials
    try:
        decoded = firebase_auth.verify_id_token(token)
    except Exception:
        raise HTTPException(status_code=HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

    firebase_uid = decoded.get("uid")
    if not firebase_uid:
        raise HTTPException(status_code=HTTP_401_UNAUTHORIZED, detail="Invalid token payload")

    user = get_or_create_user_by_firebase_uid(db, firebase_uid)
    return user
