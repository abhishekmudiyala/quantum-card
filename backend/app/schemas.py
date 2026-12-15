from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl


class Link(BaseModel):
    label: str = Field(min_length=1, max_length=40)
    url: HttpUrl


class ProfileIn(BaseModel):
    slug: str = Field(min_length=3, max_length=40, pattern=r"^[a-z0-9-]+$")
    name: str = Field(min_length=1, max_length=100)
    title: str = ""
    company: str = ""
    bio: str = Field("", max_length=500)
    email: EmailStr | None = None
    phone: str = Field("", max_length=40)
    links: list[Link] = []


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    name: str
    title: str
    company: str
    bio: str
    email: str
    phone: str
    links: list[dict]


class CardIn(BaseModel):
    label: str = Field("My card", max_length=60)


class CardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    code: str
    label: str
    created_at: datetime
    tap_url: str = ""
    tap_count: int = 0
