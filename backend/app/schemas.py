from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

Role = Literal["requester", "agent", "admin"]
Status = Literal["open", "in_progress", "resolved", "closed"]
Priority = Literal["low", "medium", "high", "urgent"]


class ReadModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserRead(ReadModel):
    id: int
    name: str
    email: str
    role: Role


class CategoryRead(ReadModel):
    id: int
    name: str


class Login(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class TicketCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=5, max_length=160)
    description: str = Field(min_length=10, max_length=4000)
    category_id: int = Field(gt=0)
    priority: Priority = "medium"


class TicketPatch(BaseModel):
    status: Status | None = None
    priority: Priority | None = None
    assignee_id: int | None = Field(default=None, gt=0)

    @model_validator(mode="after")
    def validate_patch(self):
        if not self.model_fields_set:
            raise ValueError("At least one field is required")
        if ("status" in self.model_fields_set and self.status is None) or ("priority" in self.model_fields_set and self.priority is None):
            raise ValueError("Status and priority cannot be null")
        return self


class TicketRead(ReadModel):
    id: int
    title: str
    description: str
    status: Status
    priority: Priority
    category: CategoryRead
    requester: UserRead
    assignee: UserRead | None
    created_at: datetime
    updated_at: datetime


class TicketPage(BaseModel):
    items: list[TicketRead]
    total: int
    page: int
    page_size: int


class CommentCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    body: str = Field(min_length=1, max_length=2000)


class CommentRead(ReadModel):
    id: int
    body: str
    author: UserRead
    created_at: datetime


class AuditRead(ReadModel):
    id: int
    ticket_id: int
    actor: UserRead
    action: str
    detail: str
    created_at: datetime


class Dashboard(BaseModel):
    total: int
    open: int
    in_progress: int
    resolved: int
    closed: int
    urgent: int
