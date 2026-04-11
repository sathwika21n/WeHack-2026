from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from app.api.deps import current_user_id
from app.services.matching import analyze_symptom_vector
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
    band, _score, symptoms, explanation = analyze_symptom_vector(body.symptom_vector)
    plain = explanation.replace("**", "")
    pdf_bytes = build_symptom_report_pdf(
        user_sub=user_id,
        risk_band=band,
        matched_symptoms=symptoms,
        explanation_plain=plain,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="visit-summary.pdf"'},
    )
