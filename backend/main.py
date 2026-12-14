"""CodeOn Ventures API - FastAPI application entry point.

Run locally:   uvicorn main:app --reload --port 8000
Render start:  uvicorn main:app --host 0.0.0.0 --port $PORT
"""
import logging
import re
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any, Callable, Optional

from fastapi import APIRouter, Depends, FastAPI, File, Form, HTTPException, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

import chat as chat_engine
from auth import create_token, hash_password, require_admin, verify_password
from config import settings
from database import IS_SQLITE, get_db
from models import (AdminUser, Article, Document, Event, GalleryPhoto, ImpactMetric, LeadEnquiry,
                    MediaAsset, Partner, Project, SiteSetting, TeamMember)
from schemas import (ArticleIn, ArticleOut, ArticleUpdate, ChatIn, ChatOut, DocumentIn, DocumentOut,
                     DocumentUpdate, EventIn, EventOut, EventUpdate, GalleryIn, GalleryOut, GalleryUpdate,
                     ImpactOut, ImpactUpdate, LeadIn, LeadOut, LeadUpdate, LoginIn, MediaOut,
                     PartnerIn, PartnerOut, PartnerUpdate, PasswordChangeIn, ProjectIn, ProjectOut,
                     ProjectUpdate, TeamIn, TeamOut, TeamUpdate, TokenOut)
from seed import init_db, slugify

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("codeon")
STARTED = time.time()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await init_db()
    log.info("CodeOn API ready (%s database)", "SQLite" if IS_SQLITE else "PostgreSQL")
    yield


app = FastAPI(title="CodeOn Ventures API", version="2.0.0", lifespan=lifespan,
              docs_url="/api/docs", openapi_url="/api/openapi.json", redoc_url=None)
app.add_middleware(GZipMiddleware, minimum_size=800)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_origin_regex=settings.allowed_origin_regex,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
    max_age=86400,
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return response


# ---------------------------------------------------------------- helpers
_buckets: dict[str, deque] = defaultdict(deque)


def rate_limit(request: Request, scope: str, limit: int, window: float) -> None:
    ip = (request.headers.get("x-forwarded-for", "").split(",")[0].strip()
          or (request.client.host if request.client else "unknown"))
    key, now = f"{scope}:{ip}", time.monotonic()
    q = _buckets[key]
    while q and now - q[0] > window:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(status_code=429, detail="Too many requests - please wait a moment and try again.")
    q.append(now)


async def unique_slug(db: AsyncSession, model, base: str, exclude_id: Optional[int] = None) -> str:
    base = slugify(base)
    slug, n = base, 2
    while True:
        stmt = select(model.id).where(model.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(model.id != exclude_id)
        if (await db.execute(stmt)).first() is None:
            return slug
        slug, n = f"{base}-{n}", n + 1


async def get_settings_dict(db: AsyncSession) -> dict[str, str]:
    rows = (await db.execute(select(SiteSetting))).scalars().all()
    return {r.key: r.value for r in rows}


async def get_impact(db: AsyncSession) -> ImpactMetric:
    impact = (await db.execute(select(ImpactMetric).order_by(ImpactMetric.id))).scalars().first()
    if impact is None:
        impact = ImpactMetric(id=1, schools=27, universities=6, pupils=4500, students=700, last_updated="", methodology="")
        db.add(impact)
        await db.commit()
    return impact


async def active_partners(db: AsyncSession) -> list[Partner]:
    stmt = select(Partner).where(Partner.is_active.is_(True)).order_by(Partner.display_order, Partner.id)
    return list((await db.execute(stmt)).scalars().all())


def partners_payload(items: list[Partner]) -> dict:
    return {"items": [PartnerOut.model_validate(p).model_dump() for p in items], "total": len(items)}


async def published(db: AsyncSession, model, *order, limit: Optional[int] = None, **filters) -> list:
    flag = model.is_published if hasattr(model, "is_published") else model.is_active
    stmt = select(model).where(flag.is_(True))
    for col, val in filters.items():
        stmt = stmt.where(getattr(model, col) == val)
    stmt = stmt.order_by(*order)
    if limit:
        stmt = stmt.limit(limit)
    return list((await db.execute(stmt)).scalars().all())


def dump(schema, rows) -> list[dict]:
    return [schema.model_validate(r).model_dump(mode="json") for r in rows]


# ---------------------------------------------------------------- public API
public = APIRouter(prefix="/api", tags=["public"])


@public.get("/health")
async def health(db: AsyncSession = Depends(get_db)):
    await db.execute(select(1))
    return {"status": "ok", "service": "codeon-api", "database": "sqlite" if IS_SQLITE else "postgresql",
            "uptime_seconds": int(time.time() - STARTED)}


@public.get("/bootstrap")
async def bootstrap(response: Response, db: AsyncSession = Depends(get_db)):
    """Everything the public site needs, in one fast call."""
    response.headers["Cache-Control"] = "public, max-age=30"
    impact = await get_impact(db)
    return {
        "settings": await get_settings_dict(db),
        "impact": ImpactOut.model_validate(impact).model_dump(),
        "partners": partners_payload(await active_partners(db)),
        "projects": dump(ProjectOut, await published(db, Project, Project.display_order, Project.id)),
        "events": dump(EventOut, await published(db, Event, Event.display_order, Event.id)),
        "articles": dump(ArticleOut, await published(db, Article, Article.published_at.desc(), limit=30, review_status="Approved")),
        "team": dump(TeamOut, await published(db, TeamMember, TeamMember.display_order, TeamMember.id)),
        "gallery": dump(GalleryOut, await published(db, GalleryPhoto, GalleryPhoto.display_order, GalleryPhoto.id)),
        "documents": dump(DocumentOut, await published(db, Document, Document.display_order, Document.id)),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@public.get("/settings")
async def public_settings(db: AsyncSession = Depends(get_db)):
    return await get_settings_dict(db)


@public.get("/impact", response_model=ImpactOut)
async def impact(db: AsyncSession = Depends(get_db)):
    return await get_impact(db)


@public.get("/partners")
async def partners(db: AsyncSession = Depends(get_db)):
    return partners_payload(await active_partners(db))


@public.get("/projects", response_model=list[ProjectOut])
async def projects(status: Optional[str] = None, featured: Optional[bool] = None, db: AsyncSession = Depends(get_db)):
    filters: dict[str, Any] = {}
    if status:
        filters["status"] = status
    if featured is not None:
        filters["featured"] = featured
    return await published(db, Project, Project.display_order, Project.id, **filters)


@public.get("/projects/{slug}", response_model=ProjectOut)
async def project_detail(slug: str, db: AsyncSession = Depends(get_db)):
    p = (await db.execute(select(Project).where(Project.slug == slug, Project.is_published.is_(True)))).scalar_one_or_none()
    if not p:
        raise HTTPException(404, "Project not found")
    return p


@public.get("/events", response_model=list[EventOut])
async def events(status: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    filters = {"status": status} if status else {}
    return await published(db, Event, Event.display_order, Event.id, **filters)


@public.get("/articles", response_model=list[ArticleOut])
async def articles(section: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    filters: dict[str, Any] = {"review_status": "Approved"}
    if section:
        filters["section"] = section
    return await published(db, Article, Article.published_at.desc(), **filters)


@public.get("/articles/{slug}", response_model=ArticleOut)
async def article_detail(slug: str, db: AsyncSession = Depends(get_db)):
    a = (await db.execute(select(Article).where(
        Article.slug == slug,
        Article.is_published.is_(True),
        Article.review_status == "Approved",
    ))).scalar_one_or_none()
    if not a:
        raise HTTPException(404, "Article not found")
    return a


IMAGE_UPLOADS = {"image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"}


@public.post("/articles/submit", status_code=201)
async def submit_article(
    request: Request,
    title: str = Form(..., min_length=4, max_length=250),
    author_name: str = Form(..., min_length=2, max_length=160),
    summary: str = Form(..., min_length=10, max_length=600),
    content_md: str = Form(..., min_length=20, max_length=20000),
    section: str = Form("Insights"),
    author_email: str = Form(""),
    website: str = Form(""),
    image: Optional[UploadFile] = File(None),
    db: AsyncSession = Depends(get_db),
):
    """Public community post submission — saved as Pending for admin review/moderation."""
    rate_limit(request, "article_submit", limit=5, window=600)
    if website.strip():  # honeypot trap
        return {"ok": True, "id": None, "status": "Pending"}
    clean_section = "Newsroom" if section == "Newsroom" else "Insights"
    image_url = ""
    if image is not None and image.filename:
        ctype = (image.content_type or "").lower()
        if ctype not in IMAGE_UPLOADS:
            raise HTTPException(415, "Cover image must be a PNG, JPG, WEBP, GIF, or AVIF image.")
        raw = await image.read()
        if len(raw) > settings.max_upload_mb * 1024 * 1024:
            raise HTTPException(413, f"Image is larger than {settings.max_upload_mb} MB.")
        if raw:
            asset = MediaAsset(filename=image.filename[:200], content_type=ctype, size=len(raw), data=raw)
            db.add(asset)
            await db.flush()
            image_url = media_url(asset)
    slug = await unique_slug(db, Article, title)
    art = Article(
        title=title.strip(),
        slug=slug,
        section=clean_section,
        summary=summary.strip(),
        content_md=content_md.strip(),
        image_url=image_url,
        author_name=author_name.strip(),
        author_email=author_email.strip()[:200],
        review_status="Pending",
        flag_reason="",
        is_published=False,
    )
    db.add(art)
    await db.commit()
    await db.refresh(art)
    return {"ok": True, "id": art.id, "slug": art.slug, "status": art.review_status}


@public.get("/team", response_model=list[TeamOut])
async def team(db: AsyncSession = Depends(get_db)):
    return await published(db, TeamMember, TeamMember.display_order, TeamMember.id)


@public.get("/gallery", response_model=list[GalleryOut])
async def gallery(album: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    filters = {"album": album} if album else {}
    return await published(db, GalleryPhoto, GalleryPhoto.display_order, GalleryPhoto.id, **filters)


@public.get("/documents", response_model=list[DocumentOut])
async def documents(db: AsyncSession = Depends(get_db)):
    return await published(db, Document, Document.display_order, Document.id)


STATIC_PAGES = [
    ("Home", "Build. Solve. Belong. - CodeOn Ventures Ltd, Kampala.", "/", "home"),
    ("About CodeOn", "Origin story, philosophy and our four principles.", "/about", "info"),
    ("What We Do", "Software development, innovation and coding education.", "/what-we-do", "briefcase"),
    ("Student Dev Agency", "Production web and mobile software built by student developers.", "/agency", "briefcase"),
    ("Our Work", "Case studies with challenge, role, solution and outcome.", "/work", "layers"),
    ("Education & Outreach", "Build. Solve. Belong. - coding in schools across Uganda.", "/outreach", "book-open"),
    ("Community", "Developer chapters and peer learning.", "/community", "users"),
    ("Events", "Hackathons, workshops and meetups.", "/events", "calendar"),
    ("Impact", "27 schools, 6 universities, 4,500+ pupils, 700+ students.", "/impact", "chart"),
    ("Partners", "Our 7 past partnerships and how to partner with us.", "/partners", "handshake"),
    ("Insights & Research", "Technical writing and research.", "/insights", "file"),
    ("Newsroom", "Announcements and milestones.", "/newsroom", "megaphone"),
    ("Team", "Founder Kafeero Mirembe Mercy and the CodeOn team.", "/team", "users"),
    ("Contact", "Clients, schools, partners, events and general enquiries.", "/contact", "mail"),
]


@public.get("/search-index")
async def search_index(response: Response, db: AsyncSession = Depends(get_db)):
    response.headers["Cache-Control"] = "public, max-age=60"
    items = [{"title": t, "description": d, "category": "Pages", "url": u, "icon": i} for t, d, u, i in STATIC_PAGES]
    items += [
        {"title": "Start a project", "description": "Brief the Student Dev Agency.", "category": "Quick Actions", "url": "/contact?type=Clients", "icon": "sparkles"},
        {"title": "Request a school visit", "description": "Bring Build. Solve. Belong. to your school.", "category": "Quick Actions", "url": "/contact?type=Schools", "icon": "graduation"},
        {"title": "Chat on WhatsApp (+256 777 435942)", "description": "Message the CodeOn team directly.", "category": "Quick Actions", "url": "https://wa.me/256777435942", "external": True, "icon": "message"},
        {"title": "Ask CodeOn Guide (AI)", "description": "Instant answers about CodeOn.", "category": "Quick Actions", "action": "open-guide", "icon": "sparkles"},
        {"title": "Switch colour theme", "description": "Toggle light and dark mode.", "category": "Quick Actions", "action": "toggle-theme", "icon": "sun-moon"},
    ]
    for p in await published(db, Project, Project.display_order):
        items.append({"title": p.title, "description": f"{p.status} - {p.category}", "category": "Work", "url": "/work", "icon": "layers"})
    for e in await published(db, Event, Event.display_order):
        items.append({"title": e.title, "description": f"{e.status} - {e.location}", "category": "Events", "url": "/events", "icon": "calendar"})
    for a in await published(db, Article, Article.published_at.desc(), review_status="Approved"):
        path = "/insights" if a.section == "Insights" else "/newsroom"
        items.append({"title": a.title, "description": a.summary, "category": a.section, "url": f"{path}/{a.slug}", "icon": "file"})
    return items


@public.post("/lead", status_code=201)
async def create_lead(payload: LeadIn, request: Request, db: AsyncSession = Depends(get_db)):
    rate_limit(request, "lead", limit=6, window=600)
    if payload.website.strip():  # honeypot tripped: pretend success, store nothing
        return {"ok": True, "id": None}
    lead = LeadEnquiry(**payload.model_dump(exclude={"website"}))
    db.add(lead)
    await db.commit()
    await db.refresh(lead)
    return {"ok": True, "id": lead.id}


async def live_facts(db: AsyncSession) -> tuple[list[str], dict[str, Any]]:
    i = await get_impact(db)
    ps = await active_partners(db)
    facts = [
        f"Impact (company-reported, last updated {i.last_updated}): CodeOn has reached {i.schools} schools, "
        f"{i.universities} universities, {i.pupils:,}+ pupils and {i.students:,}+ students.",
        f"CodeOn has {len(ps)} past partnerships: " + ", ".join(p.name for p in ps) + ".",
        "Founder: CodeOn Ventures Ltd was founded in Kampala by Kafeero Mirembe Mercy, who taught herself Python, HTML, CSS, "
        "JavaScript and C on a secondhand Toshiba laptop before studying Cyber Security and Digital Forensics at Victoria University.",
        "Philosophy: Local Minds Solve Local Problems Best. The four principles are Never Wait for Permission, "
        "Build to Solve Test to Grow, No Builder Left Alone, and Lift As You Climb.",
    ]
    upcoming = await published(db, Event, Event.display_order, status="Upcoming")
    if upcoming:
        facts.append("Upcoming events: " + "; ".join(f"{e.title} ({e.date_str}, {e.location})" for e in upcoming))
    else:
        facts.append("There are no upcoming events announced right now - follow CodeOn on X (@CodeOn_UG) for new dates.")
    ctx = {
        "impact": {"schools": i.schools, "universities": i.universities, "pupils": i.pupils, "students": i.students,
                   "last_updated": i.last_updated},
        "partners": [p.name for p in ps],
        "upcoming": [{"title": e.title, "date_str": e.date_str, "location": e.location} for e in upcoming],
    }
    return facts, ctx


@public.post("/chat", response_model=ChatOut)
async def chat(payload: ChatIn, request: Request, db: AsyncSession = Depends(get_db)):
    rate_limit(request, "chat", limit=20, window=60)
    history = [t.model_dump() for t in payload.history][-8:]
    facts, ctx = await live_facts(db)
    reply, source, matched_link = await chat_engine.answer(payload.message.strip(), history, facts, ctx)
    return ChatOut(reply=reply, source=source, links=chat_engine.suggest_links(payload.message, matched_link))


@public.get("/media/{media_id}/{filename}")
async def media_file(media_id: int, filename: str, db: AsyncSession = Depends(get_db)):
    asset = await db.get(MediaAsset, media_id)
    if asset is None:
        raise HTTPException(404, "File not found")
    safe_name = re.sub(r"[^A-Za-z0-9._-]+", "-", asset.filename).strip("-") or "file"
    disposition = "inline" if asset.content_type.startswith("image/") else f'inline; filename="{safe_name}"'
    return Response(content=asset.data, media_type=asset.content_type, headers={
        "Cache-Control": "public, max-age=31536000, immutable", "Content-Disposition": disposition})


# ---------------------------------------------------------------- auth
auth_router = APIRouter(prefix="/api/auth", tags=["auth"])


@auth_router.post("/login", response_model=TokenOut)
async def login(payload: LoginIn, request: Request, db: AsyncSession = Depends(get_db)):
    rate_limit(request, "login", limit=10, window=300)
    user = (await db.execute(select(AdminUser).where(AdminUser.email == payload.email.strip().lower()))).scalar_one_or_none()
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(401, "Incorrect email or password.")
    return TokenOut(access_token=create_token(user), email=user.email, role=user.role)


@auth_router.get("/me")
async def me(user: AdminUser = Depends(require_admin)):
    return {"email": user.email, "role": user.role}


# ---------------------------------------------------------------- admin API
admin = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@admin.get("/summary")
async def summary(db: AsyncSession = Depends(get_db)):
    async def count(model, *where):
        stmt = select(func.count()).select_from(model)
        for w in where:
            stmt = stmt.where(w)
        return (await db.execute(stmt)).scalar_one()
    return {
        "partners": await count(Partner, Partner.is_active.is_(True)),
        "projects": await count(Project), "events": await count(Event), "articles": await count(Article),
        "pending_articles": await count(Article, Article.review_status == "Pending"),
        "team": await count(TeamMember), "gallery": await count(GalleryPhoto), "documents": await count(Document),
        "leads": await count(LeadEnquiry), "unread_leads": await count(LeadEnquiry, LeadEnquiry.is_read.is_(False)),
        "media": await count(MediaAsset),
    }


@admin.put("/impact", response_model=ImpactOut)
async def update_impact(payload: ImpactUpdate, db: AsyncSession = Depends(get_db)):  # type: ignore[valid-type]
    impact = await get_impact(db)
    for k, v in payload.model_dump(exclude_unset=True).items():  # type: ignore[attr-defined]
        if v is not None:
            setattr(impact, k, v)
    if "last_updated" not in payload.model_fields_set:  # type: ignore[attr-defined]
        impact.last_updated = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    await db.commit()
    await db.refresh(impact)
    return impact


@admin.get("/settings")
async def admin_settings(db: AsyncSession = Depends(get_db)):
    return await get_settings_dict(db)


@admin.put("/settings")
async def update_settings(payload: dict[str, str], db: AsyncSession = Depends(get_db)):
    for key, value in payload.items():
        if not re.fullmatch(r"[a-z0-9_]{1,80}", key):
            raise HTTPException(422, f"Invalid setting key: {key}")
        row = await db.get(SiteSetting, key)
        if row is None:
            db.add(SiteSetting(key=key, value=str(value)))
        else:
            row.value = str(value)
    await db.commit()
    return await get_settings_dict(db)


@admin.get("/leads", response_model=list[LeadOut])
async def list_leads(db: AsyncSession = Depends(get_db)):
    return (await db.execute(select(LeadEnquiry).order_by(LeadEnquiry.created_at.desc()))).scalars().all()


@admin.put("/leads/{lead_id}", response_model=LeadOut)
async def update_lead(lead_id: int, payload: LeadUpdate, db: AsyncSession = Depends(get_db)):
    lead = await db.get(LeadEnquiry, lead_id)
    if lead is None:
        raise HTTPException(404, "Enquiry not found")
    lead.is_read = payload.is_read
    await db.commit()
    await db.refresh(lead)
    return lead


@admin.delete("/leads/{lead_id}", status_code=204)
async def delete_lead(lead_id: int, db: AsyncSession = Depends(get_db)):
    lead = await db.get(LeadEnquiry, lead_id)
    if lead is None:
        raise HTTPException(404, "Enquiry not found")
    await db.delete(lead)
    await db.commit()
    return Response(status_code=204)


ALLOWED_UPLOADS = {"image/png", "image/jpeg", "image/webp", "image/gif", "image/avif", "application/pdf"}


def media_url(asset: MediaAsset) -> str:
    safe = re.sub(r"[^A-Za-z0-9._-]+", "-", asset.filename).strip("-") or "file"
    return f"/api/media/{asset.id}/{safe}"


@admin.post("/upload", response_model=MediaOut, status_code=201)
async def upload(file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_UPLOADS:
        raise HTTPException(415, "Please upload a PNG, JPG, WEBP, GIF, AVIF image or a PDF.")
    data = await file.read()
    if len(data) > settings.max_upload_mb * 1024 * 1024:
        raise HTTPException(413, f"File is larger than {settings.max_upload_mb} MB.")
    if not data:
        raise HTTPException(422, "The file is empty.")
    asset = MediaAsset(filename=(file.filename or "upload")[:200], content_type=content_type, size=len(data), data=data)
    db.add(asset)
    await db.commit()
    await db.refresh(asset)
    return MediaOut(id=asset.id, filename=asset.filename, content_type=asset.content_type, size=asset.size,
                    created_at=asset.created_at, url=media_url(asset))


@admin.get("/media", response_model=list[MediaOut])
async def list_media(db: AsyncSession = Depends(get_db)):
    stmt = select(MediaAsset.id, MediaAsset.filename, MediaAsset.content_type, MediaAsset.size,
                  MediaAsset.created_at).order_by(MediaAsset.created_at.desc())
    rows = (await db.execute(stmt)).all()
    out = []
    for r in rows:
        tmp = MediaAsset(id=r.id, filename=r.filename)
        out.append(MediaOut(id=r.id, filename=r.filename, content_type=r.content_type, size=r.size,
                            created_at=r.created_at, url=media_url(tmp)))
    return out


@admin.delete("/media/{media_id}", status_code=204)
async def delete_media(media_id: int, db: AsyncSession = Depends(get_db)):
    asset = await db.get(MediaAsset, media_id)
    if asset is None:
        raise HTTPException(404, "File not found")
    await db.delete(asset)
    await db.commit()
    return Response(status_code=204)


@admin.post("/password")
async def change_password(payload: PasswordChangeIn, user: AdminUser = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    if not verify_password(payload.current_password, user.hashed_password):
        raise HTTPException(400, "Your current password is incorrect.")
    db_user = await db.get(AdminUser, user.id)
    db_user.hashed_password = hash_password(payload.new_password)
    await db.commit()
    return {"ok": True}


def register_crud(name: str, model, create_schema, update_schema, out_schema, order: Callable[[], list],
                  slug_source: Optional[str] = None) -> None:
    """Generic admin CRUD: GET list / POST create / PUT update / DELETE for one table."""
    router = APIRouter(prefix=f"/api/admin/{name}", tags=[f"admin:{name}"], dependencies=[Depends(require_admin)])

    async def apply_slug(db: AsyncSession, obj, explicit: Optional[str]) -> None:
        if slug_source:
            obj.slug = await unique_slug(db, model, explicit or getattr(obj, slug_source), getattr(obj, "id", None))

    @router.get("", response_model=list[out_schema])
    async def list_items(db: AsyncSession = Depends(get_db)):
        return (await db.execute(select(model).order_by(*order()))).scalars().all()

    @router.post("", response_model=out_schema, status_code=201)
    async def create_item(payload: create_schema, db: AsyncSession = Depends(get_db)):
        data = payload.model_dump()
        if "published_at" in data and data["published_at"] is None:
            data.pop("published_at")
        obj = model(**data)
        await apply_slug(db, obj, data.get("slug"))
        db.add(obj)
        await db.commit()
        await db.refresh(obj)
        return obj

    @router.put("/{item_id}", response_model=out_schema)
    async def update_item(item_id: int, payload: update_schema, db: AsyncSession = Depends(get_db)):
        obj = await db.get(model, item_id)
        if obj is None:
            raise HTTPException(404, f"{name[:-1].title()} not found")
        data = payload.model_dump(exclude_unset=True)
        for k, v in data.items():
            if v is None:
                continue
            setattr(obj, k, v)
        if slug_source and ("slug" in data or slug_source in data):
            await apply_slug(db, obj, data.get("slug") or None)
        await db.commit()
        await db.refresh(obj)
        return obj

    @router.delete("/{item_id}", status_code=204)
    async def delete_item(item_id: int, db: AsyncSession = Depends(get_db)):
        obj = await db.get(model, item_id)
        if obj is None:
            raise HTTPException(404, f"{name[:-1].title()} not found")
        await db.delete(obj)
        await db.commit()
        return Response(status_code=204)

    app.include_router(router)


app.include_router(public)
app.include_router(auth_router)
app.include_router(admin)
register_crud("partners", Partner, PartnerIn, PartnerUpdate, PartnerOut, lambda: [Partner.display_order, Partner.id])
register_crud("projects", Project, ProjectIn, ProjectUpdate, ProjectOut, lambda: [Project.display_order, Project.id], slug_source="title")
register_crud("events", Event, EventIn, EventUpdate, EventOut, lambda: [Event.display_order, Event.id])
register_crud("articles", Article, ArticleIn, ArticleUpdate, ArticleOut, lambda: [Article.published_at.desc()], slug_source="title")
register_crud("team", TeamMember, TeamIn, TeamUpdate, TeamOut, lambda: [TeamMember.display_order, TeamMember.id])
register_crud("gallery", GalleryPhoto, GalleryIn, GalleryUpdate, GalleryOut, lambda: [GalleryPhoto.album, GalleryPhoto.display_order, GalleryPhoto.id])
register_crud("documents", Document, DocumentIn, DocumentUpdate, DocumentOut, lambda: [Document.display_order, Document.id])


@app.get("/", include_in_schema=False)
async def root():
    return {"service": "CodeOn Ventures API", "docs": "/api/docs", "health": "/api/health"}
