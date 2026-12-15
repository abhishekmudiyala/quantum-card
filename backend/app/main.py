"""Quantum Card API.

Flow: a user creates a profile, registers an NFC card for it, and writes the
card's tap URL (/t/<code>) onto an NFC tag. Tapping the tag on a phone hits
/t/<code>, which logs the tap and redirects to the public profile page.
"""
import os

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import models, schemas
from .db import Base, engine, get_db
from .vcard import build_vcard

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
PUBLIC_API_URL = os.getenv("PUBLIC_API_URL", "http://localhost:8000")

Base.metadata.create_all(engine)

app = FastAPI(title="Quantum Card API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=[FRONTEND_URL], allow_methods=["*"], allow_headers=["*"])


def _profile_or_404(db: Session, slug: str) -> models.Profile:
    profile = db.scalar(select(models.Profile).where(models.Profile.slug == slug))
    if not profile:
        raise HTTPException(404, "Profile not found")
    return profile


def _card_out(db: Session, card: models.Card) -> schemas.CardOut:
    taps = db.scalar(select(func.count()).select_from(models.Tap).where(models.Tap.card_id == card.id))
    out = schemas.CardOut.model_validate(card)
    out.tap_url = f"{PUBLIC_API_URL}/t/{card.code}"
    out.tap_count = taps or 0
    return out


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/profiles", response_model=schemas.ProfileOut, status_code=201)
def create_profile(data: schemas.ProfileIn, db: Session = Depends(get_db)):
    if db.scalar(select(models.Profile).where(models.Profile.slug == data.slug)):
        raise HTTPException(409, "That link name is taken")
    profile = models.Profile(**data.model_dump(mode="json", exclude_none=True))
    db.add(profile)
    db.commit()
    return profile


@app.get("/api/profiles/{slug}", response_model=schemas.ProfileOut)
def get_profile(slug: str, db: Session = Depends(get_db)):
    return _profile_or_404(db, slug)


@app.put("/api/profiles/{slug}", response_model=schemas.ProfileOut)
def update_profile(slug: str, data: schemas.ProfileIn, db: Session = Depends(get_db)):
    profile = _profile_or_404(db, slug)
    if data.slug != slug and db.scalar(select(models.Profile).where(models.Profile.slug == data.slug)):
        raise HTTPException(409, "That link name is taken")
    for key, value in data.model_dump(mode="json").items():
        setattr(profile, key, value if value is not None else "")
    db.commit()
    return profile


@app.get("/api/profiles/{slug}/vcard")
def profile_vcard(slug: str, db: Session = Depends(get_db)):
    profile = _profile_or_404(db, slug)
    return Response(
        build_vcard(profile),
        media_type="text/vcard",
        headers={"Content-Disposition": f'attachment; filename="{profile.slug}.vcf"'},
    )


@app.post("/api/profiles/{slug}/cards", response_model=schemas.CardOut, status_code=201)
def create_card(slug: str, data: schemas.CardIn, db: Session = Depends(get_db)):
    profile = _profile_or_404(db, slug)
    card = models.Card(label=data.label, profile=profile)
    db.add(card)
    db.commit()
    return _card_out(db, card)


@app.get("/api/profiles/{slug}/cards", response_model=list[schemas.CardOut])
def list_cards(slug: str, db: Session = Depends(get_db)):
    return [_card_out(db, c) for c in _profile_or_404(db, slug).cards]


@app.delete("/api/cards/{code}", status_code=204)
def delete_card(code: str, db: Session = Depends(get_db)):
    card = db.scalar(select(models.Card).where(models.Card.code == code))
    if not card:
        raise HTTPException(404, "Card not found")
    db.delete(card)
    db.commit()


@app.get("/t/{code}")
def tap(code: str, request: Request, db: Session = Depends(get_db)):
    """The URL written to the NFC tag. Logs the tap, then opens the profile."""
    card = db.scalar(select(models.Card).where(models.Card.code == code))
    if not card:
        raise HTTPException(404, "This card isn't linked to a profile")
    db.add(models.Tap(card_id=card.id, user_agent=request.headers.get("user-agent", "")[:300]))
    db.commit()
    return RedirectResponse(f"{FRONTEND_URL}/p/{card.profile.slug}", status_code=302)
