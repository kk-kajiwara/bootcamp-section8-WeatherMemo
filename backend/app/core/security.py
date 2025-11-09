# app/core/security.py
from fastapi import HTTPException, Depends, Header
from firebase_admin import auth

def verify_id_token(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail={"code": "UNAUTHORIZED", "message": "Missing token"})
    
    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            raise HTTPException(status_code=401, detail={"code": "UNAUTHORIZED", "message": "Invalid scheme"})
        
        decoded_token = auth.verify_id_token(token)
        return decoded_token
    except Exception:
        raise HTTPException(status_code=401, detail={"code": "UNAUTHORIZED", "message": "Invalid token"})
