"""Styled PDF visit brief for patient and clinician use."""

from __future__ import annotations

from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas


PAGE_WIDTH, PAGE_HEIGHT = letter
LEFT = 54
RIGHT = PAGE_WIDTH - 54
TOP = PAGE_HEIGHT - 48
BOTTOM = 52

INK = colors.HexColor("#1f2937")
MUTED = colors.HexColor("#5b6472")
ROSE = colors.HexColor("#b76e79")
ROSE_DARK = colors.HexColor("#8f4f59")
ROSE_LIGHT = colors.HexColor("#f8ecef")
SLATE_LIGHT = colors.HexColor("#eef2f7")
BORDER = colors.HexColor("#d7dde7")


def build_symptom_report_pdf(
    *,
    user_sub: str,
    response_id: str,
    summary_markdown: str,
    provider_note: str,
    risk_band: str,
    matched_symptoms: list[str],
    explanation_plain: str,
    disclaimer: str,
    probability: float | None = None,
    top_contributing_features: list[str] | None = None,
) -> bytes:
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    y = TOP

    reported_items, visit_notes = _extract_summary_bits(summary_markdown)
    key_factors = top_contributing_features or matched_symptoms

    def new_page() -> None:
        nonlocal y
        c.showPage()
        y = TOP

    def ensure_space(height_needed: float) -> None:
        nonlocal y
        if y - height_needed < BOTTOM:
            new_page()

    def draw_wrapped(
        text: str,
        *,
        x: float,
        width: float,
        font: str = "Helvetica",
        size: int = 10,
        color=INK,
        leading: float = 14,
    ) -> float:
        nonlocal y
        c.setFont(font, size)
        c.setFillColor(color)
        lines = simpleSplit(text, font, size, width)
        ensure_space(max(leading, len(lines) * leading))
        for line in lines:
            c.drawString(x, y, line)
            y -= leading
        return y

    def section(title: str, subtitle: str | None = None) -> None:
        nonlocal y
        ensure_space(42)
        c.setFillColor(ROSE_DARK)
        c.setFont("Helvetica-Bold", 12)
        c.drawString(LEFT, y, title)
        y -= 16
        if subtitle:
            draw_wrapped(subtitle, x=LEFT, width=RIGHT - LEFT, font="Helvetica", size=9, color=MUTED, leading=12)
        y -= 6

    def bullet_block(items: list[str], *, width: float, bullet_color=ROSE_DARK) -> None:
        nonlocal y
        for item in items:
            wrapped = simpleSplit(item, "Helvetica", 10, width - 18)
            ensure_space(max(18, 14 * len(wrapped)))
            c.setFillColor(bullet_color)
            c.circle(LEFT + 4, y - 3, 2.3, fill=1, stroke=0)
            c.setFillColor(INK)
            c.setFont("Helvetica", 10)
            c.drawString(LEFT + 14, y - 6, wrapped[0])
            y -= 14
            for line in wrapped[1:]:
                c.drawString(LEFT + 14, y - 6, line)
                y -= 14
            y -= 2

    def metric_chip(x: float, title: str, value: str, width: float = 156) -> None:
        nonlocal y
        c.setFillColor(SLATE_LIGHT)
        c.roundRect(x, y - 42, width, 36, 10, fill=1, stroke=0)
        c.setFillColor(MUTED)
        c.setFont("Helvetica", 8)
        c.drawString(x + 10, y - 16, title.upper())
        c.setFillColor(INK)
        c.setFont("Helvetica-Bold", 12)
        c.drawString(x + 10, y - 31, value)

    def banner() -> None:
        nonlocal y
        c.setFillColor(ROSE_LIGHT)
        c.roundRect(LEFT, y - 64, RIGHT - LEFT, 64, 18, fill=1, stroke=0)
        c.setFillColor(ROSE_DARK)
        c.setFont("Helvetica-Bold", 18)
        c.drawString(LEFT + 18, y - 24, "Endometriosis Visit Brief")
        c.setFillColor(MUTED)
        c.setFont("Helvetica", 9)
        c.drawString(LEFT + 18, y - 40, "Concise summary for the patient and clinician. Non-diagnostic.")
        y -= 84

    def meta_row() -> None:
        nonlocal y
        ensure_space(58)
        label = user_sub if len(user_sub) <= 34 else user_sub[:31] + "..."
        metric_chip(LEFT, "Risk band", risk_band.capitalize(), 146)
        metric_chip(LEFT + 158, "Probability", f"{round((probability or 0) * 100)}%" if probability is not None else "N/A", 116)
        metric_chip(LEFT + 286, "Response ID", response_id[:8], 96)
        metric_chip(LEFT + 394, "Patient ref", label, RIGHT - (LEFT + 394))
        y -= 56

    banner()
    meta_row()

    section(
        "Why this report exists",
        "Use this page to help structure a specialist or primary-care conversation. It is intended "
        "to highlight symptoms, care guidance, and model context without replacing clinical judgment.",
    )

    section("Reported symptoms", "Most relevant answers from the check-in.")
    bullet_block(reported_items or ["No reported symptom items were available in the submitted summary."], width=RIGHT - LEFT)

    section("Care guidance", "Short note the patient can act on before or after the visit.")
    draw_wrapped(provider_note, x=LEFT, width=RIGHT - LEFT, font="Helvetica", size=10, color=INK)
    y -= 4

    section("Model context", "A screening-style output derived from the structured symptom model.")
    model_lines = [
        f"Risk band: {risk_band.capitalize()}",
    ]
    if probability is not None:
        model_lines.append(f"Estimated probability: {round(probability * 100, 1)}%")
    if key_factors:
        model_lines.append(f"Top contributing factors: {', '.join(key_factors)}")
    bullet_block(model_lines, width=RIGHT - LEFT, bullet_color=ROSE)
    draw_wrapped(explanation_plain, x=LEFT, width=RIGHT - LEFT, font="Helvetica", size=10, color=INK)
    y -= 4

    if visit_notes:
        section("Patient notes", "Free-text detail entered during check-in.")
        draw_wrapped(visit_notes, x=LEFT, width=RIGHT - LEFT, font="Helvetica", size=10, color=INK)
        y -= 4

    section("Discussion prompts", "Questions or topics a patient may want to cover during the visit.")
    bullet_block(
        [
            "Could these symptoms fit endometriosis or another overlapping condition?",
            "What next steps would help clarify the cause of pain or cycle-related symptoms?",
            "What symptom tracking, imaging, labs, or referrals would be most useful from here?",
        ],
        width=RIGHT - LEFT,
        bullet_color=ROSE_DARK,
    )

    section("Important note")
    draw_wrapped(disclaimer, x=LEFT, width=RIGHT - LEFT, font="Helvetica-Oblique", size=9, color=MUTED, leading=12)

    c.setStrokeColor(BORDER)
    c.line(LEFT, BOTTOM + 8, RIGHT, BOTTOM + 8)
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 8)
    c.drawString(LEFT, BOTTOM - 4, "Generated by Endometriosis Analyser")
    c.drawRightString(RIGHT, BOTTOM - 4, "For visit preparation only")

    c.save()
    return buf.getvalue()


def _extract_summary_bits(summary_markdown: str) -> tuple[list[str], str | None]:
    reported: list[str] = []
    visit_notes: list[str] = []
    section = ""

    for raw_line in summary_markdown.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith("## "):
            heading = line[3:].strip().lower()
            if heading == "what you reported":
                section = "reported"
            elif heading == "notes for your visit":
                section = "notes"
            else:
                section = ""
            continue
        if section == "reported" and line.startswith("- "):
            reported.append(_strip_markdown(line[2:]))
        elif section == "notes":
            visit_notes.append(_strip_markdown(line))

    return reported, " ".join(visit_notes) if visit_notes else None


def _strip_markdown(text: str) -> str:
    return text.replace("**", "").replace("_", "").replace("#", "").strip()
