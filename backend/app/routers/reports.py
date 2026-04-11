from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response

from app.api.deps import current_user_id
from app.services.matching import analyze_input
from app.services.ml_predictor import InvalidModelInputError, ModelArtifactsMissingError
from app.services.pdf_report import build_symptom_report_pdf
from app.schemas.analyzer import AnalyzeIn

router = APIRouter(prefix="/reports", tags=["reports"])


@router.post("/visit-summary.pdf")
def visit_summary_pdf(
    body: AnalyzeIn,
    user_id: Annotated[str, Depends(current_user_id)],
) -> Response:
    """
    Bundles the same analysis as /analyzer/analyze into a PDF for the specialist visit.
    """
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

    plain = result.explanation_markdown.replace("**", "")
    pdf_bytes = build_symptom_report_pdf(
        user_sub=user_id,
        risk_band=result.risk_band,
        matched_symptoms=result.matched_symptoms,
        explanation_plain=plain,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="visit-summary.pdf"'},
    )
