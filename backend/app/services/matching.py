"""
Similarity-based risk banding (stub).

Production: embed user + reference cases with sentence-transformers, store in pgvector/FAISS,
query with cosine similarity, calibrate thresholds on held-out data, and always return
non-diagnostic language.
"""

from __future__ import annotations

import math
from typing import Literal

RiskBand = Literal["low", "moderate", "high"]


def _cosine(a: list[float], b: list[float]) -> float:
    if len(a) != len(b) or not a:
        return 0.0
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


# Toy reference vectors (same dimension as client must send). Replace with DB + real embeddings.
_REFERENCE = [
    {"label": "confirmed_case_A", "vector": [0.2, 0.8, 0.1, 0.4, 0.3], "symptoms": ["dysmenorrhea", "dyspareunia"]},
    {"label": "confirmed_case_B", "vector": [0.7, 0.3, 0.6, 0.2, 0.5], "symptoms": ["chronic pelvic pain", "dysmenorrhea"]},
    {"label": "confirmed_case_C", "vector": [0.1, 0.2, 0.9, 0.8, 0.1], "symptoms": ["GI flare around menses", "bloating"]},
]


def analyze_symptom_vector(user_vector: list[float]) -> tuple[RiskBand, float, list[str], str]:
    best_score = -1.0
    best_match = _REFERENCE[0]
    for row in _REFERENCE:
        s = _cosine(user_vector, row["vector"])
        if s > best_score:
            best_score = s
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
    return band, best_score, symptoms, explanation
