"""Startup seeder: creates tables and inserts verified CodeOn content when empty.

Only verified facts from the CodeOn Charter, the developer brief and the legacy
site are used here. Nothing is invented - admins extend content via /admin.
"""
import logging
import re
from datetime import datetime, timezone

from sqlalchemy import func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from auth import hash_password
from config import settings
from database import IS_SQLITE, Base, SessionLocal, engine
from models import (AdminUser, Article, Document, Event, GalleryPhoto, ImpactMetric,
                    Partner, Project, SiteSetting, TeamMember)

log = logging.getLogger("codeon.seed")

DEFAULT_SETTINGS: dict[str, str] = {
    "company_name": "CodeOn Ventures Ltd.",
    "tagline": "Build. Solve. Belong.",
    "hero_headline": "Building technology. Solving real problems. Creating opportunities.",
    "hero_subheadline": "CodeOn Ventures Ltd brings together technology solutions, innovation and community to help people and organisations build, solve and grow through technology.",
    "hero_note": "A Kampala-based company where student developers ship real software, take coding into schools, and bring builders together at hackathons.",
    "philosophy": "Local Minds Solve Local Problems Best",
    "philosophy_text": "Someone living in a community, when properly trained and equipped, can solve local challenges in agriculture, education, healthcare and daily life better and faster than any outsider.",
    "mission": "CodeOn is a global family of builders and problem solvers - bound by code, driven by purpose, and connected for life.",
    "vision": "A Uganda where every curious young person has the skills, community and opportunity to build technology that solves the problems around them.",
    "contact_email": "info@codeondigital.com",
    "schools_email": "school@codeondigital.com",
    "partners_email": "chapter@codeondigital.com",
    "phone": "+256 777 435942",
    "whatsapp_url": "https://wa.me/256777435942",
    "address": "Kampala, Uganda",
    "ursb_reg_no": "80043215742576",
    "ursb_note": "CodeOn Ventures Ltd. is a verified registered company with the Uganda Registration Services Bureau (URSB), Reg. No. 80043215742576. Certificate available on request.",
    "linkedin_url": "https://www.linkedin.com/company/codeon-ventures/",
    "youtube_url": "https://www.youtube.com/@Codeon-h1i",
    "x_url": "https://x.com/CodeOn_UG",
    "tiktok_url": "https://tiktok.com/@buildwithcodeon",
    "announcement": "",
}

PARTNERS = [
    ("Zindi", "Data Science Community", "https://zindi.africa"),
    ("Logos Circle Kampala", "Community", ""),
    ("FINCA", "Financial Services", ""),
    ("AWS SBG - Victoria University", "University & Cloud", ""),  # ONE combined entry
    ("DEVIUEA", "Developer Community", ""),
    ("UNOC", "Organisation", ""),
    ("Web3 Club", "Developer Community", ""),
]

PROJECTS = [
    dict(title="codeondigital.com - CodeOn Platform", category="Web Platform", status="Live", featured=True,
         image_url="/images/agency1.webp",
         challenge="CodeOn needed one credible home for its agency, schools programme and events that non-technical staff could keep up to date.",
         role="Designed, engineered and maintained in-house by the Student Dev Agency.",
         solution="A glassmorphic React front end backed by a FastAPI + PostgreSQL content system with a simple admin dashboard.",
         technologies="React, TypeScript, Vite, FastAPI, PostgreSQL",
         outcome="Impact figures, partners, events and stories are now updated from one dashboard without touching code."),
    dict(title="CodeOn Guide - AI Visitor Assistant", category="AI", status="Live", featured=True,
         image_url="/images/team_screen.webp",
         challenge="Visitors, schools and clients kept asking the same routing questions across email and WhatsApp.",
         role="Built and grounded by the agency team.",
         solution="An on-site assistant that answers only from CodeOn's verified knowledge base and routes people to the right inbox.",
         technologies="FastAPI, LLM API, Retrieval",
         outcome="Every answer is grounded in CodeOn's own knowledge base and ends with a clear next step."),
    dict(title="Hack 4 Bodas - AI for Boda Boda Mobility", category="Hackathon", status="Prototype", featured=True,
         image_url="/images/events_hack4bodas.webp",
         challenge="Motorcycle taxi (boda boda) transit in Kampala faces serious safety and mobility challenges.",
         role="CodeOn team entry at the Hack 4 Bodas hackathon.",
         solution="An AI prototype built with Google's Gemma models to tackle urban transit and safety problems.",
         technologies="Google Gemma, Python",
         outcome="Working prototype built and demonstrated during the hackathon."),
    dict(title="Build with AI - Makerere Hackathon Entry", category="Hackathon", status="Completed", featured=False,
         image_url="/images/events_hackathon_room.webp",
         challenge="Ship a working AI-powered product inside a time-boxed university hackathon.",
         role="Competitive team entry from CodeOn developers.",
         solution="Software taken through a full discovery-to-demo cycle at Makerere University.",
         technologies="AI tooling, Web",
         outcome="Completed entry and live demo delivered at the Makerere hackathon."),
    dict(title="Build. Solve. Belong. Certification Pathway", category="Education", status="In Progress", featured=False,
         image_url="/images/outreach_laptop_kids.webp",
         challenge="Many schools rarely get hands-on access to laptops, real code or a clear path into tech.",
         role="Designed and delivered by CodeOn's outreach leads.",
         solution="Hands-on laptop sessions plus a structured certification pathway learners can carry forward.",
         technologies="Python, HTML, CSS, JavaScript",
         outcome="Part of the programme that has reached 27 schools and 4,500+ pupils."),
]

ARTICLES = [
    dict(section="Insights", title="Local Minds Solve Local Problems Best", image_url="/images/outreach_classroom.webp",
         summary="Why CodeOn believes the people closest to a problem are best placed to solve it.",
         content_md="## The idea\n\nSomeone living in a community, when properly trained and equipped, can solve local challenges in agriculture, education, healthcare and daily life better and faster than any outsider.\n\n## What it means for CodeOn\n\nEverything we do - the Student Dev Agency, the Build. Solve. Belong. school programme and our hackathons - exists to train and equip local builders, then put them in front of real problems.\n\n## Our principles\n\n- **Never Wait for Permission**\n- **Build to Solve, Test to Grow**\n- **No Builder Left Alone**\n- **Lift As You Climb**"),
    dict(section="Insights", title="How the CodeOn Flywheel Funds School Outreach", image_url="/images/agency3.webp",
         summary="Commercial engineering, school outreach and hackathons - three pillars that power each other.",
         content_md="## 1. Student Dev Agency\n\nUniversity student developers build production-grade software for paying clients, gaining real engineering discipline while generating sustainable revenue.\n\n## 2. Build. Solve. Belong.\n\nAgency revenue, mentorship and technical standards directly fund structured coding education, mentorship and certification in underserved and rural schools.\n\n## 3. Hackathons & Events\n\nSprints and competitions where learners build and test solutions to real-world problems together - and where the next agency developers are discovered."),
    dict(section="Newsroom", title="CodeOn launches its new full-stack website", image_url="/images/team_lineup.webp",
         summary="codeondigital.com now runs on a live content system the whole team can update.",
         content_md="CodeOn Ventures Ltd has moved codeondigital.com from a static site to a full-stack platform. Impact figures, partners, events, team profiles and stories are now managed from a simple admin dashboard.\n\nThe site keeps CodeOn's glass design and real photography, and adds an AI guide grounded in verified company information."),
    dict(section="Newsroom", title="CodeOn builds with Gemma at Hack 4 Bodas", image_url="/images/events_hack4bodas.webp",
         summary="Our team joined Kampala's Hack 4 Bodas hackathon to build AI for smart city mobility.",
         content_md="CodeOn participated in Hack 4 Bodas, focusing on AI built with Google's Gemma models to tackle real-world urban transit and safety challenges for Kampala's boda boda riders."),
]

TEAM = [
    dict(name="Kafeero Mirembe Mercy", role="Founder", arm="CodeOn Ventures Ltd", is_founder=True, image_url="/images/founder_mercy.jpg",
         bio="Taught herself programming - Python, HTML, CSS, JavaScript and C - on a secondhand Toshiba laptop before studying Cyber Security and Digital Forensics at Victoria University. She founded CodeOn in Kampala to end the isolation self-taught builders face and to bridge the gap between talent and opportunity."),
    dict(name="Justin", role="Agency Manager", arm="Student Dev Agency",
         bio="Oversees client project discovery, architectural reviews, quality assurance and engineering sprints."),
    dict(name="NALIPO EVERLYNE", role="Outreach Lead", arm="Build. Solve. Belong.", image_url="/images/team_nalipo_everlyne.jpg",
         bio="Directs school partnerships, student mentorship curriculum and classroom laptop sessions across Uganda."),
    dict(name="Ramathan Nsubuga", role="Outreach Lead", arm="Build. Solve. Belong.",
         bio="Leads classroom logistics, coding labs, student certification pathways and educator relationships."),
    dict(name="Humphrey", role="Event Director", arm="Hackathons & Events",
         bio="Orchestrates technical hackathons, sponsor collaborations, American Center Kampala sessions and demo days."),
    dict(name="Nakangu Josephine", role="Event Director", arm="Hackathons & Events", image_url="/images/team_nakangu_josephine.jpg",
         bio="Directs community chapter operations, event venue programming, speaker sessions and attendee experience."),
]

EVENTS = [
    dict(title="Hack 4 Bodas - AI for Smart City Mobility", subtitle="Build with Gemma - AI for Kampala's boda boda transit",
         category="Hackathon", location="Kampala, Uganda", date_str="2026", status="Past", image_url="/images/events_hack4bodas.webp",
         description="CodeOn participated in Hack 4 Bodas, focusing on utilizing AI built with Google's Gemma models to tackle real-world urban transit and safety challenges across Kampala."),
    dict(title="American Center Kampala - Dev Workshop", subtitle="Hosted at U.S. Embassy Uganda",
         category="Workshop", location="American Center, Kampala", date_str="2026", status="Past", image_url="/images/embassy2.webp",
         description="Hands-on developer workshops bringing CodeOn builders and student developers together at the U.S. Embassy's American Center in Kampala."),
    dict(title="Build with AI - Makerere Hackathon", subtitle="CodeOn Team Entry & Demo",
         category="Hackathon", location="Makerere University, Kampala", date_str="2026", status="Past", image_url="/images/events_hackathon_room.webp",
         description="Competitive team entry showcasing software built from discovery-to-demo cycles by CodeOn developers."),
    dict(title="CodeOn Team Culture Day", subtitle="Merch launch & founding team gathering",
         category="Community", location="Kampala, Uganda", date_str="2026", status="Past", image_url="/images/agency2.webp",
         description="Official community gathering uniting all three arms - agency developers, school outreach leads and event coordinators."),
]

GALLERY = [
    ("outreach", "outreach_classroom", "A packed classroom", "A packed classroom during a CodeOn outreach session"),
    ("outreach", "outreach_laptop_kids", "Hands on the laptop", "Young students gathered around a laptop with the CodeOn banner"),
    ("outreach", "outreach_showing_laptop", "Showing real code", "A CodeOn volunteer showing code to a room of students"),
    ("outreach", "outreach_field", "Outdoor session wrap-up", "Students posing outdoors with the CodeOn banner"),
    ("outreach", "outreach_blue_group", "Welcoming a new school", "A full class in blue uniforms with the CodeOn team"),
    ("outreach", "outreach_blue_wave", "Excited to learn", "Students waving with hands raised"),
    ("outreach", "outreach_chalkboard", "Ebenezer Children's Centre", "A teacher at the chalkboard at Ebenezer Children's Centre"),
    ("outreach", "outreach_twoboys", "New friends & young coders", "Students posing together with CodeOn"),
    ("outreach", "outreach_purple_group", "A full house in purple", "A full classroom of students with the CodeOn banner"),
    ("outreach", "outreach_tinroom", "Story time with code", "A CodeOn volunteer holding a laptop for young students"),
    ("outreach", "outreach_girl_closeup", "A quiet moment", "A CodeOn volunteer sitting with a young student"),
    ("outreach", "outreach_girl_ear", "Curious minds", "A curious young student"),
    ("outreach", "outreach_talking", "Getting to know each other", "A CodeOn volunteer talking with a line of students"),
    ("outreach", "outreach_crowd", "A full school courtyard", "Students cheering at a CodeOn school visit"),
    ("outreach", "outreach_brickclass1", "Classroom session", "Students seated during a lesson in a brick classroom"),
    ("outreach", "outreach_beekeeping", "Learning in the community", "CodeOn learners on a community field visit"),
    ("team", "team_lineup", "The CodeOn team", "The CodeOn leadership and member team standing together"),
    ("team", "team_whiteboard", "After a session", "Team members together after a session"),
    ("team", "team_river_dock", "Team retreat", "The team on a retreat by the water"),
    ("team", "team_four_named", "Isaac, James, Emmanuelle & Mirembe", "Isaac, James, Emmanuelle and Mirembe at a CodeOn event"),
    ("team", "team_office_trio", "At the office", "Team members at the CodeOn office"),
    ("team", "team_screen", "Reviewing the platform", "Team reviewing the CodeOn platform on screen"),
    ("events", "events_hack4bodas", "Hack 4 Bodas", "CodeOn at the Hack 4 Bodas hackathon"),
    ("events", "events_hackathon_room", "Hackathon room", "Participants working on laptops at a hackathon"),
    ("events", "embassy1", "Speaking at a tech event", "A CodeOn member speaking at a tech event"),
    ("events", "embassy2", "American Center Kampala", "CodeOn members at the American Center Kampala"),
    ("agency", "agency3", "Planning session", "Agency planning session around a boardroom table"),
    ("agency", "agency2", "The agency team", "Agency team members together after a session"),
    ("agency", "agency1", "Studio work", "CodeOn Student Dev Agency at work"),
]


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:200] or "item"


async def _empty(db: AsyncSession, model) -> bool:
    return (await db.execute(select(func.count()).select_from(model))).scalar_one() == 0


async def seed(db: AsyncSession) -> None:
    existing_rows = {r.key: r for r in (await db.execute(select(SiteSetting))).scalars().all()}
    for key, value in DEFAULT_SETTINGS.items():
        if key not in existing_rows:
            db.add(SiteSetting(key=key, value=value))
    if "ursb_note" in existing_rows and "being verified" in existing_rows["ursb_note"].value.lower():
        existing_rows["ursb_note"].value = DEFAULT_SETTINGS["ursb_note"]

    if await _empty(db, ImpactMetric):
        db.add(ImpactMetric(
            id=1, schools=27, universities=6, pupils=4500, students=700,
            last_updated=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            methodology=("Company-reported figures. Each counter measures a separate, non-overlapping group: "
                         "schools and universities are distinct institutions where CodeOn has run at least one session; "
                         "pupils are primary and secondary school learners; students are university and tertiary learners. "
                         "Figures are reviewed and updated by the CodeOn team."),
        ))

    if await _empty(db, Partner):
        for i, (name, category, url) in enumerate(PARTNERS, start=1):
            db.add(Partner(name=name, category=category, website_url=url, display_order=i,
                           description="Past partnership with the CodeOn community."))

    if await _empty(db, Project):
        for i, p in enumerate(PROJECTS, start=1):
            db.add(Project(slug=slugify(p["title"]), display_order=i, **p))

    if await _empty(db, Event):
        for i, e in enumerate(EVENTS, start=1):
            db.add(Event(display_order=i, **e))

    if await _empty(db, Article):
        for a in ARTICLES:
            db.add(Article(slug=slugify(a["title"]), **a))

    if await _empty(db, TeamMember):
        for i, t in enumerate(TEAM, start=1):
            db.add(TeamMember(display_order=i, **t))
    else:
        founder = (await db.execute(select(TeamMember).where(TeamMember.is_founder.is_(True)))).scalars().first()
        if founder and not founder.image_url:
            founder.image_url = "/images/founder_mercy.jpg"
        members = (await db.execute(select(TeamMember))).scalars().all()
        for m in members:
            if m.name in ("Evelyne", "NALIPO EVERLYNE"):
                m.name = "NALIPO EVERLYNE"
                if not m.image_url:
                    m.image_url = "/images/team_nalipo_everlyne.jpg"
            elif m.name == "Ramathan":
                m.name = "Ramathan Nsubuga"
            elif m.name in ("Josephyne", "Nakangu Josephine"):
                m.name = "Nakangu Josephine"
                if not m.image_url:
                    m.image_url = "/images/team_nakangu_josephine.jpg"

    if await _empty(db, GalleryPhoto):
        for i, (album, img, title, caption) in enumerate(GALLERY, start=1):
            db.add(GalleryPhoto(album=album, title=title, caption=caption, image_url=f"/images/{img}.webp", display_order=i))

    if await _empty(db, Document):
        db.add(Document(title="The CodeOn Charter", display_order=1, file_url="",
                        description="Our philosophy, principles and the self-funding flywheel behind CodeOn. Upload the PDF from the admin dashboard to make it downloadable."))

    if await _empty(db, AdminUser):
        db.add(AdminUser(email=settings.admin_email, hashed_password=hash_password(settings.admin_initial_password), role="owner"))
        log.info("Seeded initial admin account for %s", settings.admin_email)

    await db.commit()


ARTICLE_NEW_COLUMNS = [
    ("author_name", "VARCHAR(160)", "'CodeOn Editorial'"),
    ("author_email", "VARCHAR(200)", "''"),
    ("review_status", "VARCHAR(20)", "'Approved'"),
    ("flag_reason", "VARCHAR(300)", "''"),
]


async def _migrate_schema(conn) -> None:
    """Safely add new columns to existing PostgreSQL / SQLite tables without losing data."""
    if IS_SQLITE:
        existing = {row[1] for row in (await conn.execute(text("PRAGMA table_info(articles)"))).fetchall()}
        for col, typ, default in ARTICLE_NEW_COLUMNS:
            if col not in existing:
                await conn.execute(text(f"ALTER TABLE articles ADD COLUMN {col} {typ} NOT NULL DEFAULT {default}"))
    else:
        for col, typ, default in ARTICLE_NEW_COLUMNS:
            await conn.execute(text(f"ALTER TABLE articles ADD COLUMN IF NOT EXISTS {col} {typ} NOT NULL DEFAULT {default}"))


async def init_db() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await _migrate_schema(conn)
    async with SessionLocal() as db:
        await seed(db)
