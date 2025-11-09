from __future__ import annotations
from typing import List, Optional
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.auth import verify_id_token_and_get_user
from app.db.session import get_db
from app.db import models  # models.Memo: id, owner_id, content, created_at

router = APIRouter(prefix="/memos", tags=["memos"])


class MemoCreate(BaseModel):
    content: str = Field(..., max_length=2000)


class MemoUpdate(BaseModel):
    content: str = Field(..., max_length=2000)


class MemoOut(BaseModel):
    id: int
    content: str
    owner_id: int
    created_at: Optional[datetime] = None


def _to_out(m) -> MemoOut:
    return MemoOut(
        id=m.id,
        content=m.content,
        owner_id=m.owner_id,
        created_at=getattr(m, "created_at", None),
    )


@router.get("", response_model=List[MemoOut])
def list_memos(
    mine: int = Query(1, description="1=自分のメモのみ, 0=全体（管理用途）"),
    db: Session = Depends(get_db),
    current_user=Depends(verify_id_token_and_get_user),
):
    q = db.query(models.Memo)
    if mine == 1:
        q = q.filter(models.Memo.owner_id == current_user.id)
    q = q.order_by(models.Memo.id.desc())
    return [_to_out(m) for m in q.all()]


@router.post("", response_model=MemoOut, status_code=status.HTTP_201_CREATED)
def create_memo(
    payload: MemoCreate,
    db: Session = Depends(get_db),
    current_user=Depends(verify_id_token_and_get_user),
):
    m = models.Memo(
        content=payload.content.strip(),
        owner_id=current_user.id,
    )
    if hasattr(m, "created_at") and getattr(m, "created_at") is None:
        try:
            m.created_at = datetime.utcnow()
        except Exception:
            pass
    db.add(m)
    db.commit()
    db.refresh(m)
    return _to_out(m)


@router.get("/{memo_id}", response_model=MemoOut)
def get_memo(
    memo_id: int = Path(..., ge=1),
    db: Session = Depends(get_db),
    current_user=Depends(verify_id_token_and_get_user),
):
    m = db.query(models.Memo).filter(
        models.Memo.id == memo_id,
        models.Memo.owner_id == current_user.id,
    ).first()
    if not m:
        raise HTTPException(status_code=404, detail="Memo not found")
    return _to_out(m)


@router.put("/{memo_id}", response_model=MemoOut)
def update_memo(
    memo_id: int = Path(..., ge=1),
    payload: MemoUpdate = None,
    db: Session = Depends(get_db),
    current_user=Depends(verify_id_token_and_get_user),
):
    m = db.query(models.Memo).filter(
        models.Memo.id == memo_id,
        models.Memo.owner_id == current_user.id,
    ).first()
    if not m:
        raise HTTPException(status_code=404, detail="Memo not found")

    m.content = payload.content.strip()
    db.add(m)
    db.commit()
    db.refresh(m)
    return _to_out(m)


@router.delete("/{memo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_memo(
    memo_id: int = Path(..., ge=1),
    db: Session = Depends(get_db),
    current_user=Depends(verify_id_token_and_get_user),
):
    m = db.query(models.Memo).filter(
        models.Memo.id == memo_id,
        models.Memo.owner_id == current_user.id,
    ).first()
    if not m:
        raise HTTPException(status_code=404, detail="Memo not found")

    db.delete(m)
    db.commit()
    return None
