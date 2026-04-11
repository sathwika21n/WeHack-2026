from fastapi import APIRouter

from app.schemas.survey import SurveyResponseIn, SurveyResponseOut
from app.services.survey_definition import get_survey_schema
from app.services.summary import build_summary_markdown, new_response_id

router = APIRouter(prefix="/survey", tags=["survey"])


@router.get("/schema")
def survey_schema():
    return get_survey_schema()


@router.post("/responses", response_model=SurveyResponseOut)
def submit_responses(body: SurveyResponseIn) -> SurveyResponseOut:
    summary, suggest, provider_note = build_summary_markdown(body.answers)
    return SurveyResponseOut(
        response_id=new_response_id(),
        summary_markdown=summary,
        suggest_providers=suggest,
        provider_note=provider_note,
    )
