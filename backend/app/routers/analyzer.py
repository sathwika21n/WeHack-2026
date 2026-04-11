from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.deps import current_user_id
from app.services.matching import analyze_symptom_vector
from app.schemas.analyzer import AnalyzeIn, AnalyzeOut

router = APIRouter(prefix="/analyzer", tags=["analyzer"])


@router.post("/analyze", response_model=AnalyzeOut)
def analyze(
    body: AnalyzeIn,
    _user: Annotated[str, Depends(current_user_id)],
) -> AnalyzeOut:
    band, score, symptoms, explanation = analyze_symptom_vector(body.symptom_vector)
    return AnalyzeOut(
        risk_band=band,
        similarity_score=round(score, 4),
        matched_symptoms=symptoms,
        explanation_markdown=explanation,
    )
