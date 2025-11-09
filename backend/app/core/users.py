from app.db.session import SessionLocal
from app.db.models import User

def get_or_create_user(firebase_uid: str):
    db = SessionLocal()
    user = db.query(User).filter(User.firebase_uid == firebase_uid).first()
    if not user:
        user = User(firebase_uid=firebase_uid)
        db.add(user)
        db.commit()
        db.refresh(user)
    db.close()
    return user
