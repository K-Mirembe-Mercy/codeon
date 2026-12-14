"""Pydantic request/response schemas."""
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, create_model

ProjectStatus = Literal["Live", "Completed", "In Progress", "Prototype", "Concept"]
EventStatus = Literal["Upcoming", "Past"]
ArticleSection = Literal["Insights", "Newsroom"]
ReviewStatus = Literal["Pending", "Approved", "Flagged"]
EnquiryType = Literal["Clients", "Schools", "Partners", "Events", "General"]
Album = Literal["outreach", "team", "events", "agency", "community"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


def make_optional(model: type[BaseModel], name: str) -> type[BaseModel]:
    """Build a PATCH-style schema where every field is optional."""
    fields = {k: (Optional[f.annotation], None) for k, f in model.model_fields.items()}
    return create_model(name, **fields)  # type: ignore[call-overload]


# ---------- Impact ----------
class ImpactIn(BaseModel):
    schools: int = Field(ge=0)
    universities: int = Field(ge=0)
    pupils: int = Field(ge=0)
    students: int = Field(ge=0)
    last_updated: str = ""
    methodology: str = ""


class ImpactOut(ImpactIn, ORM):
    pass


ImpactUpdate = make_optional(ImpactIn, "ImpactUpdate")


# ---------- Partners ----------
class PartnerIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    category: str = ""
    description: str = ""
    website_url: str = ""
    logo_url: str = ""
    display_order: int = 0
    is_active: bool = True


class PartnerOut(PartnerIn, ORM):
    id: int


PartnerUpdate = make_optional(PartnerIn, "PartnerUpdate")


# ---------- Projects ----------
class ProjectIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    slug: str = ""
    category: str = ""
    challenge: str = ""
    role: str = ""
    solution: str = ""
    technologies: str = ""
    outcome: str = ""
    status: ProjectStatus = "Completed"
    image_url: str = ""
    featured: bool = False
    is_published: bool = True
    display_order: int = 0


class ProjectOut(ProjectIn, ORM):
    id: int


ProjectUpdate = make_optional(ProjectIn, "ProjectUpdate")


# ---------- Events ----------
class EventIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    subtitle: str = ""
    category: str = ""
    date_str: str = ""
    location: str = ""
    description: str = ""
    status: EventStatus = "Upcoming"
    image_url: str = ""
    registration_url: str = ""
    is_published: bool = True
    display_order: int = 0


class EventOut(EventIn, ORM):
    id: int


EventUpdate = make_optional(EventIn, "EventUpdate")


# ---------- Articles ----------
class ArticleIn(BaseModel):
    title: str = Field(min_length=1, max_length=250)
    slug: str = ""
    section: ArticleSection = "Insights"
    summary: str = ""
    content_md: str = ""
    image_url: str = ""
    author_name: str = "CodeOn Editorial"
    author_email: str = ""
    review_status: ReviewStatus = "Approved"
    flag_reason: str = ""
    published_at: Optional[datetime] = None
    is_published: bool = True


class ArticleOut(ArticleIn, ORM):
    id: int


ArticleUpdate = make_optional(ArticleIn, "ArticleUpdate")


# ---------- Team ----------
class TeamIn(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    role: str = ""
    arm: str = ""
    bio: str = ""
    image_url: str = ""
    is_founder: bool = False
    display_order: int = 0
    is_active: bool = True


class TeamOut(TeamIn, ORM):
    id: int


TeamUpdate = make_optional(TeamIn, "TeamUpdate")


# ---------- Gallery ----------
class GalleryIn(BaseModel):
    album: Album = "outreach"
    title: str = ""
    caption: str = ""
    image_url: str = Field(min_length=1)
    display_order: int = 0
    is_active: bool = True


class GalleryOut(GalleryIn, ORM):
    id: int


GalleryUpdate = make_optional(GalleryIn, "GalleryUpdate")


# ---------- Documents ----------
class DocumentIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = ""
    file_url: str = ""
    display_order: int = 0
    is_active: bool = True


class DocumentOut(DocumentIn, ORM):
    id: int


DocumentUpdate = make_optional(DocumentIn, "DocumentUpdate")


# ---------- Leads ----------
class LeadIn(BaseModel):
    enquiry_type: EnquiryType = "General"
    full_name: str = Field(min_length=2, max_length=160)
    email: str = Field(min_length=5, max_length=200, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    phone: str = Field(default="", max_length=60)
    organization: str = Field(default="", max_length=200)
    message: str = Field(min_length=5, max_length=5000)
    website: str = ""  # honeypot - real visitors never fill this in


class LeadOut(ORM):
    id: int
    enquiry_type: str
    full_name: str
    email: str
    phone: str
    organization: str
    message: str
    is_read: bool
    created_at: datetime


class LeadUpdate(BaseModel):
    is_read: bool


# ---------- Media ----------
class MediaOut(ORM):
    id: int
    filename: str
    content_type: str
    size: int
    created_at: datetime
    url: str = ""


# ---------- Auth ----------
class LoginIn(BaseModel):
    email: str
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    email: str
    role: str


class PasswordChangeIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=10, max_length=200)


# ---------- Chat ----------
class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=4000)


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=1500)
    history: list[ChatTurn] = Field(default_factory=list, max_length=12)


class ChatOut(BaseModel):
    reply: str
    source: Literal["llm", "knowledge"]
    links: list[dict] = Field(default_factory=list)
