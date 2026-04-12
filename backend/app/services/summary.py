import uuid
from typing import Any

from app.services.survey_definition import SURVEY_VERSION, get_survey_schema


def _format_answer(qid: str, raw: Any) -> str:
    if raw is None or raw == "":
        return "Not answered"

    schema = get_survey_schema()
    for section in schema.sections:
        for q in section.questions:
            if q.id != qid:
                continue
            if q.type == "scale_1_10":
                return str(raw)
            if q.options:
                if isinstance(raw, list):
                    labels = []
                    for item in raw:
                        opt = next((o for o in q.options if o.id == item), None)
                        labels.append(opt.label if opt else str(item))
                    return ", ".join(labels) if labels else str(raw)
                opt = next((o for o in q.options if o.id == raw), None)
                return opt.label if opt else str(raw)
            return str(raw)
    return str(raw)


def build_summary_markdown(answers: dict[str, Any]) -> tuple[str, bool, str]:
    """
    Returns (markdown, suggest_providers, provider_note).
    Uses the same structured features collected for the ML model.
    """
    menstrual_irregularity = answers.get("menstrual_irregularity")
    pain_level = answers.get("chronic_pain_level")
    hormone_abnormality = answers.get("hormone_level_abnormality")
    infertility = answers.get("infertility")
    bmi = answers.get("bmi")
    age = answers.get("patient_age")

    lines: list[str] = [
        "# Your check-in summary",
        "",
        f"_Generated from app survey v{SURVEY_VERSION}. Not medical advice._",
        "",
        "## Patient details",
        "",
    ]

    def line(title: str, qid: str) -> None:
        lines.append(f"- **{title}:** {_format_answer(qid, answers.get(qid))}")

    line("Patient name", "patient_name")
    line("Patient age", "patient_age")
    line("BMI", "bmi")

    lines.extend(
        [
            "",
            "## Structured model inputs",
            "",
        ]
    )

    line("Menstrual irregularity", "menstrual_irregularity")
    line("Chronic pain level (0–10)", "chronic_pain_level")
    line("Hormone level abnormality", "hormone_level_abnormality")
    line("Infertility", "infertility")

    notes = answers.get("notes")
    if notes:
        lines.extend(["", "## Notes for your visit", "", str(notes)])

    lines.extend(
        [
            "",
            "## Suggested next steps",
            "",
            "- Bring this structured summary to a gynecologist, reproductive endocrinologist, or primary care clinician.",
            "- Ask whether any additional history, imaging, labs, or symptom tracking would help clarify next steps.",
            "",
        ]
    )

    try:
        pain_level_num = int(pain_level) if pain_level is not None else 0
    except (TypeError, ValueError):
        pain_level_num = 0
    try:
        bmi_num = float(bmi) if bmi is not None else 0
    except (TypeError, ValueError):
        bmi_num = 0
    try:
        age_num = int(age) if age is not None else 0
    except (TypeError, ValueError):
        age_num = 0

    suggest = (
        menstrual_irregularity == "1"
        or hormone_abnormality == "1"
        or infertility == "1"
        or pain_level_num >= 7
        or bmi_num <= 18.5
        or age_num >= 35
    )

    if suggest:
        provider_note = (
            "Based on these answers, it would be reasonable to schedule an evaluation with a "
            "gynecologist or reproductive health clinician. If symptoms worsen suddenly or feel "
            "urgent, seek prompt medical care."
        )
    else:
        provider_note = (
            "Routine follow-up with a clinician is still reasonable if symptoms persist, change, "
            "or you want a more complete work-up."
        )

    return "\n".join(lines), suggest, provider_note


def new_response_id() -> str:
    return str(uuid.uuid4())
