from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any, Literal

from app.services.ml_predictor import (
    InvalidModelInputError,
    ModelArtifactsMissingError,
    PredictionResult,
    predict_endometriosis,
)

RiskBand = Literal["low", "moderate", "high"]


@dataclass(frozen=True)
class AnalyzeResult:
    risk_band: RiskBand
    similarity_score: float
    matched_symptoms: list[str]
    explanation_markdown: str
    disclaimer: str
    probability: float | None = None
    top_contributing_features: list[str] | None = None
    model_source: Literal["ml_model", "demo_similarity"] = "demo_similarity"


def _cosine(a: list[float], b: list[float]) -> float:
    if len(a) != len(b) or not a:
        return 0.0
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


_REFERENCE = [
    {"label": "confirmed_case_A", "vector": [0.2, 0.8, 0.1, 0.4, 0.3], "symptoms": ["dysmenorrhea", "dyspareunia"]},
    {
        "label": "confirmed_case_B",
        "vector": [0.7, 0.3, 0.6, 0.2, 0.5],
        "symptoms": ["chronic pelvic pain", "dysmenorrhea"],
    },
    {"label": "confirmed_case_C", "vector": [0.1, 0.2, 0.9, 0.8, 0.1], "symptoms": ["GI flare around menses", "bloating"]},
]


def _from_prediction(result: PredictionResult) -> AnalyzeResult:
    return AnalyzeResult(
        risk_band=result.risk_band,  # type: ignore[arg-type]
        similarity_score=result.probability,
        matched_symptoms=result.top_contributing_features,
        explanation_markdown=result.explanation_markdown,
        disclaimer=result.disclaimer,
        probability=result.probability,
        top_contributing_features=result.top_contributing_features,
        model_source="ml_model",
    )


def analyze_profile(profile: dict[str, Any]) -> AnalyzeResult:
    result = predict_endometriosis(profile)
    return _from_prediction(result)


def analyze_symptom_vector(user_vector: list[float]) -> AnalyzeResult:
    best_score = -1.0
    best_match = _REFERENCE[0]
    for row in _REFERENCE:
        score = _cosine(user_vector, row["vector"])
        if score > best_score:
            best_score = score
            best_match = row

    if best_score < 0.35:
        band: RiskBand = "low"
    elif best_score < 0.65:
        band = "moderate"
    else:
        band = "high"

    symptoms = list(best_match["symptoms"])
    explanation = (
        "This is not a diagnosis. Based on similarity to anonymised patterns from people with "
        "confirmed endometriosis in our research dataset, your reported symptom profile falls "
        f"in the **{band}** similarity band. Many conditions can overlap; only a specialist can "
        "evaluate you. You may want to speak to a gynaecologist about these symptoms, especially "
        "if they affect daily life or are getting worse."
    )
    return AnalyzeResult(
        risk_band=band,
        similarity_score=round(best_score, 4),
        matched_symptoms=symptoms,
        explanation_markdown=explanation,
        disclaimer=(
            "This is not a clinical diagnosis. Endometriosis often takes years to diagnose; "
            "speak with a qualified specialist."
        ),
        model_source="demo_similarity",
    )


def analyze_input(
    *,
    symptom_vector: list[float] | None = None,
    structured_profile: dict[str, Any] | None = None,
) -> AnalyzeResult:
    if structured_profile is not None:
        try:
            return analyze_profile(structured_profile)
        except (ModelArtifactsMissingError, InvalidModelInputError):
            if symptom_vector is None:
                raise
    if symptom_vector is None:
        raise InvalidModelInputError("No analyzable inputs were provided.")
    return analyze_symptom_vector(symptom_vector)
