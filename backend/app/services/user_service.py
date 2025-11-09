# apps/backend/app/services/user_service.py
from sqlalchemy.orm import Session
from app.db import models  # SQLAlchemy models.py に User を定義しておく

def get_or_create_user_by_firebase_uid(db: Session, firebase_uid: str):
    user = db.query(models.User).filter(models.User.firebase_uid == firebase_uid).first()
    if user:
        return user
    # 最低限のフィールドだけ作る（必要なら display_name/email を decoded token から取る）
    new_user = models.User(firebase_uid=firebase_uid)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user
