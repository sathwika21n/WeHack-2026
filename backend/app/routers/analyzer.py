from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import current_user_id
from app.services.matching import analyze_input
from app.services.ml_predictor import InvalidModelInputError, ModelArtifactsMissingError, model_status
from app.schemas.analyzer import AnalyzeIn, AnalyzeOut

router = APIRouter(prefix="/analyzer", tags=["analyzer"])


@router.post("/analyze", response_model=AnalyzeOut)
def analyze(
    body: AnalyzeIn,
    _user: Annotated[str, Depends(current_user_id)],
) -> AnalyzeOut:
    try:
        result = analyze_input(
            symptom_vector=body.symptom_vector,
            structured_profile=(
                body.structured_symptoms.model_dump() if body.structured_symptoms is not None else None
            ),
        )
    except ModelArtifactsMissingError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except InvalidModelInputError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return AnalyzeOut(
        risk_band=result.risk_band,
        similarity_score=round(result.similarity_score, 4),
        matched_symptoms=result.matched_symptoms,
        explanation_markdown=result.explanation_markdown,
        probability=result.probability,
        top_contributing_features=result.top_contributing_features,
        model_source=result.model_source,
        disclaimer=result.disclaimer,
    )


@router.get("/model-status")
def analyzer_model_status() -> dict:
    return model_status()
