# app/schemas/memo.py
from pydantic import BaseModel
from datetime import datetime

class MemoBase(BaseModel):
    content: str

class MemoCreate(MemoBase):
    pass

class MemoUpdate(MemoBase):  # ←追加
    pass

class MemoOut(MemoBase):
    id: int
    owner_id: str
    created_at: datetime

    class Config:
        from_attributes = True  # Pydantic v2
