# app/api/deps.py

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from types import SimpleNamespace

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Authorization: Bearer <id_token> を受け取りユーザー情報を返す。
    ローカル開発では "test-token" を受け入れる。
    """
    token = credentials.credentials if credentials else None
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing token")

    if token == "test-token":
        return SimpleNamespace(id="test-user")

    # TODO: Firebase を有効化する場合は auth.verify_id_token(token) をここで呼ぶ
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
