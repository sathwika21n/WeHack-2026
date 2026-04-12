from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib
import numpy as np

from app.core.config import get_settings


@dataclass(frozen=True)
class PredictionResult:
    probability: float
    risk_band: str
    top_contributing_features: list[str]
    explanation_markdown: str
    disclaimer: str


DISCLAIMER = (
    "This is not a clinical diagnosis. These results are informational only and should be "
    "reviewed with a qualified clinician."
)

THRESHOLDS = {"low": 0.35, "moderate": 0.65}


class ModelArtifactsMissingError(RuntimeError):
    pass


class InvalidModelInputError(ValueError):
    pass


def _probability_to_risk_band(probability: float) -> str:
    if probability < THRESHOLDS["low"]:
        return "low"
    if probability < THRESHOLDS["moderate"]:
        return "moderate"
    return "high"


def _explanation(probability: float, risk_band: str, top_features: list[str]) -> str:
    pct = round(probability * 100, 1)
    low_cutoff = int(THRESHOLDS["low"] * 100)
    moderate_cutoff = int(THRESHOLDS["moderate"] * 100)

    if top_features:
        feature_text = ", ".join(top_features)
        factors_line = f"Key factors in this model run: **{feature_text}**."
    else:
        factors_line = "The model could not identify standout contributing features for this run."

    if risk_band == "low":
        decision_line = (
            f"The result is **low** because the model probability is below **{low_cutoff}%**."
        )
        interpretation_line = (
            "Based on this model alone, endometriosis appears **less likely**, but it still cannot "
            "be ruled out."
        )
    elif risk_band == "moderate":
        decision_line = (
            f"The result is **moderate** because the model probability falls between "
            f"**{low_cutoff}%** and **{moderate_cutoff}%**."
        )
        interpretation_line = (
            "Based on this model alone, endometriosis **may be possible**, so discussing these "
            "symptoms with a clinician would be reasonable."
        )
    else:
        decision_line = (
            f"The result is **high** because the model probability is at or above "
            f"**{moderate_cutoff}%**."
        )
        interpretation_line = (
            "Based on this model alone, endometriosis **may be more likely**, but this is still "
            "not a diagnosis."
        )

    return (
        f"This structured model estimates a **{risk_band}**-band pattern match with a probability "
        f"of **{pct}%** based on the training features. {decision_line} {interpretation_line} "
        f"{factors_line} Endometriosis shares symptoms with many other conditions, so this should "
        "only be used as screening-style context for a clinician conversation."
    )


@lru_cache
def _load_artifacts() -> tuple[Any, Any, list[str]]:
    settings = get_settings()
    models_dir = settings.resolved_ml_models_dir
    model_path = models_dir / "endometriosis_model.pkl"
    scaler_path = models_dir / "scaler.pkl"
    feature_names_path = models_dir / "feature_names.pkl"

    missing = [path.name for path in (model_path, scaler_path, feature_names_path) if not path.exists()]
    if missing:
        raise ModelArtifactsMissingError(
            f"Missing ML artefacts in {models_dir}: {', '.join(missing)}. Train the model first."
        )

    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    feature_names = list(joblib.load(feature_names_path))
    return model, scaler, feature_names


def predict_endometriosis(profile: dict[str, Any]) -> PredictionResult:
    model, scaler, feature_names = _load_artifacts()

    try:
        feature_vector = np.array([profile[name] for name in feature_names], dtype=float).reshape(1, -1)
    except KeyError as exc:
        raise InvalidModelInputError(f"Missing feature: {exc.args[0]}") from exc

    scaled = scaler.transform(feature_vector)
    probability = float(model.predict_proba(scaled)[0][1])
    risk_band = _probability_to_risk_band(probability)

    importances = getattr(model, "feature_importances_", None)
    ranked_features: list[str] = []
    if importances is not None:
        ranked_features = [
            name
            for name, _ in sorted(
                zip(feature_names, importances, strict=True),
                key=lambda item: item[1],
                reverse=True,
            )[:3]
        ]

    return PredictionResult(
        probability=round(probability, 4),
        risk_band=risk_band,
        top_contributing_features=ranked_features,
        explanation_markdown=_explanation(probability, risk_band, ranked_features),
        disclaimer=DISCLAIMER,
    )


def model_status() -> dict[str, Any]:
    settings = get_settings()
    models_dir = settings.resolved_ml_models_dir
    try:
        _model, _scaler, feature_names = _load_artifacts()
        return {
            "available": True,
            "models_dir": str(models_dir),
            "feature_names": feature_names,
        }
    except ModelArtifactsMissingError as exc:
        return {
            "available": False,
            "models_dir": str(models_dir),
            "error": str(exc),
        }
