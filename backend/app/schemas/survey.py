from typing import Any, Literal

from pydantic import BaseModel, Field


class SurveyOption(BaseModel):
    id: str
    label: str


class SurveyQuestion(BaseModel):
    id: str
    prompt: str
    type: Literal["single_select", "multi_select", "scale_1_10", "text_short", "number"]
    required: bool = False
    options: list[SurveyOption] | None = None
    help_text: str | None = None


class SurveySection(BaseModel):
    id: str
    title: str
    description: str | None = None
    questions: list[SurveyQuestion]


class SurveySchemaOut(BaseModel):
    version: str
    title: str
    description: str
    sections: list[SurveySection]


class SurveyResponseIn(BaseModel):
    answers: dict[str, Any] = Field(default_factory=dict)
    client_meta: dict[str, str] | None = None


class ProviderSuggestion(BaseModel):
    name: str
    address: str | None = None
    distance_km: float | None = None
    note: str | None = None


class SurveyResponseOut(BaseModel):
    response_id: str
    summary_markdown: str
    suggest_providers: bool
    provider_note: str
