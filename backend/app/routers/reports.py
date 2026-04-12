from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from app.api.deps import current_user_id
from app.services.pdf_report import build_symptom_report_pdf
from app.schemas.analyzer import VisitSummaryPdfIn

router = APIRouter(prefix="/reports", tags=["reports"])


@router.post("/visit-summary.pdf")
def visit_summary_pdf(
    body: VisitSummaryPdfIn,
    user_id: Annotated[str, Depends(current_user_id)],
) -> Response:
    """
    Bundles the generated summary and model output into a downloadable PDF.
    """
    plain = body.explanation_markdown.replace("**", "")
    pdf_bytes = build_symptom_report_pdf(
        user_sub=user_id,
        response_id=body.response_id,
        summary_markdown=body.summary_markdown,
        provider_note=body.provider_note,
        risk_band=body.risk_band,
        matched_symptoms=body.matched_symptoms,
        explanation_plain=plain,
        disclaimer=body.disclaimer,
        probability=body.probability,
        top_contributing_features=body.top_contributing_features,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="patient_report.pdf"'},
    )
