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
    Heuristic flags for demo: stronger symptoms -> suggest booking a gynecologist.
    """
    period = answers.get("period_pain")
    outside = answers.get("pain_outside_period")
    intercourse = answers.get("pain_intercourse")
    gi = answers.get("gi_symptoms")
    fatigue = answers.get("fatigue")

    lines: list[str] = [
        "# Your check-in summary",
        "",
        f"_Generated from app survey v{SURVEY_VERSION}. Not medical advice._",
        "",
        "## What you reported",
        "",
    ]

    def line(title: str, qid: str) -> None:
        lines.append(f"- **{title}:** {_format_answer(qid, answers.get(qid))}")

    line("Period pain (last 3 months)", "period_pain")
    line("Pelvic pain outside of period", "pain_outside_period")
    line("Pain with intercourse / penetration", "pain_intercourse")
    line("GI symptoms around cycle", "gi_symptoms")
    line("Cycle-related fatigue (0–10)", "fatigue")

    notes = answers.get("notes")
    if notes:
        lines.extend(["", "## Notes for your visit", "", str(notes)])

    lines.extend(
        [
            "",
            "## Suggested next steps",
            "",
            "- Bring this summary to a gynecologist or primary care clinician.",
            "- Track symptoms over 2–3 cycles if you can (dates, intensity, triggers).",
            "",
        ]
    )

    severe_period = period in ("severe", "incapacitating")
    often_outside = outside in ("often", "most_days")
    bad_intercourse = intercourse == "moderate_severe"
    bad_gi = gi in ("noticeable", "severe")
    try:
        fatigue_num = int(fatigue) if fatigue is not None else 0
    except (TypeError, ValueError):
        fatigue_num = 0

    suggest = severe_period or often_outside or bad_intercourse or bad_gi or fatigue_num >= 7

    if suggest:
        provider_note = (
            "Based on your answers, consider scheduling an evaluation with a gynecologist "
            "when you can. If pain is sudden and severe, seek urgent care."
        )
    else:
        provider_note = (
            "Routine follow-up with a gynecologist is still reasonable for persistent questions "
            "or peace of mind."
        )

    return "\n".join(lines), suggest, provider_note


def new_response_id() -> str:
    return str(uuid.uuid4())
