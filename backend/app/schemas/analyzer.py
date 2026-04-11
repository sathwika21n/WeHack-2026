from typing import Literal

from pydantic import BaseModel, Field, model_validator

RiskBand = Literal["low", "moderate", "high"]


class AppleSignInIn(BaseModel):
    """Development stub: pass a stable user id; production should verify Apple identityToken."""

    apple_user_id: str = Field(min_length=1, description="Stable Apple user identifier")


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class StructuredSymptomsIn(BaseModel):
    Age: float = Field(ge=18, le=50)
    Menstrual_Irregularity: int = Field(ge=0, le=1)
    Chronic_Pain_Level: float = Field(ge=0, le=10)
    Hormone_Level_Abnormality: int = Field(ge=0, le=1)
    Infertility: int = Field(ge=0, le=1)
    BMI: float = Field(ge=15, le=40)


class AnalyzeIn(BaseModel):
    """Accept either the legacy demo vector or the structured ML-ready profile."""

    symptom_vector: list[float] | None = Field(default=None, min_length=5, max_length=5)
    structured_symptoms: StructuredSymptomsIn | None = None

    @model_validator(mode="after")
    def validate_payload(self) -> "AnalyzeIn":
        if self.symptom_vector is None and self.structured_symptoms is None:
            raise ValueError("Provide either symptom_vector or structured_symptoms.")
        return self


class AnalyzeOut(BaseModel):
    risk_band: RiskBand
    similarity_score: float
    matched_symptoms: list[str]
    explanation_markdown: str
    probability: float | None = None
    top_contributing_features: list[str] | None = None
    model_source: Literal["ml_model", "demo_similarity"] = "demo_similarity"
    disclaimer: str = (
        "This is not a clinical diagnosis. Endometriosis often takes years to diagnose; "
        "speak with a qualified specialist."
    )


class VisitSummaryPdfIn(BaseModel):
    response_id: str
    summary_markdown: str
    provider_note: str
    risk_band: RiskBand
    matched_symptoms: list[str]
    explanation_markdown: str
    disclaimer: str
    probability: float | None = None
    top_contributing_features: list[str] | None = None
