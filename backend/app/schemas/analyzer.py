from typing import Literal

from pydantic import BaseModel, Field

RiskBand = Literal["low", "moderate", "high"]


class AppleSignInIn(BaseModel):
    """Development stub: pass a stable user id; production should verify Apple identityToken."""

    apple_user_id: str = Field(min_length=1, description="Stable Apple user identifier")


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class AnalyzeIn(BaseModel):
    """Client-computed symptom vector (e.g. from on-device embedding or fixed-size scores)."""

    symptom_vector: list[float] = Field(min_length=5, max_length=5)


class AnalyzeOut(BaseModel):
    risk_band: RiskBand
    similarity_score: float
    matched_symptoms: list[str]
    explanation_markdown: str
    disclaimer: str = (
        "This is not a clinical diagnosis. Endometriosis often takes years to diagnose; "
        "speak with a qualified specialist."
    )
