"""Styled PDF patient report for patient and clinician review."""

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
SECTION_GAP = 12
BLOCK_GAP = 8
ITEM_GAP = 6
LINE_GAP = 14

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

    summary_sections = _extract_summary_sections(summary_markdown)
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
        ensure_space(54)
        c.setFillColor(ROSE_DARK)
        c.setFont("Helvetica-Bold", 12)
        c.drawString(LEFT, y, title)
        y -= 16
        if subtitle:
            draw_wrapped(
                subtitle,
                x=LEFT,
                width=RIGHT - LEFT,
                font="Helvetica",
                size=9,
                color=MUTED,
                leading=12,
            )
        y -= BLOCK_GAP

    def bullet_block(items: list[str], *, width: float, bullet_color=ROSE_DARK) -> None:
        nonlocal y
        for item in items:
            wrapped = simpleSplit(item, "Helvetica", 10, width - 18)
            ensure_space(max(20, LINE_GAP * len(wrapped)))
            c.setFillColor(bullet_color)
            c.circle(LEFT + 4, y - 3, 2.3, fill=1, stroke=0)
            c.setFillColor(INK)
            c.setFont("Helvetica", 10)
            c.drawString(LEFT + 14, y - 6, wrapped[0])
            y -= LINE_GAP
            for line in wrapped[1:]:
                c.drawString(LEFT + 14, y - 6, line)
                y -= LINE_GAP
            y -= ITEM_GAP

    def paragraph_block(items: list[str], *, width: float, font: str = "Helvetica", size: int = 10) -> None:
        nonlocal y
        for item in items:
            draw_wrapped(item, x=LEFT, width=width, font=font, size=size, color=INK, leading=LINE_GAP)
            y -= ITEM_GAP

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
        c.drawString(LEFT + 18, y - 24, "Patient Report")
        c.setFillColor(MUTED)
        c.setFont("Helvetica", 9)
        c.drawString(LEFT + 18, y - 40, "A patient-friendly summary to support a clinician conversation.")
        y -= 84

    def meta_row() -> None:
        nonlocal y
        ensure_space(58)
        metric_chip(LEFT, "Result level", risk_band.capitalize(), 170)
        metric_chip(
            LEFT + 184,
            "Estimated probability",
            f"{round((probability or 0) * 100)}%" if probability is not None else "N/A",
            170,
        )
        y -= 64

    banner()
    meta_row()

    section(
        "How to use this report",
        "This report brings together the patient's check-in answers, model result, and care guidance "
        "in one place. It is meant to support discussion, not replace medical evaluation.",
    )

    section("Care guidance", "A brief next-step note for the patient.")
    draw_wrapped(provider_note, x=LEFT, width=RIGHT - LEFT, font="Helvetica", size=10, color=INK)
    y -= SECTION_GAP

    for title, items in summary_sections:
        section(title, "Information carried over from the summary page.")
        if items:
            bullet_items = [item for item in items if item.startswith("- ")]
            text_items = [item for item in items if not item.startswith("- ")]
            if bullet_items:
                bullet_block(
                    [_strip_markdown(item[2:]) for item in bullet_items],
                    width=RIGHT - LEFT,
                )
            if text_items:
                paragraph_block([_strip_markdown(item) for item in text_items], width=RIGHT - LEFT)
        else:
            paragraph_block(["No details were available for this section."], width=RIGHT - LEFT)
        y -= SECTION_GAP - ITEM_GAP

    section("Model result", "A screening-style estimate based on the entered health details.")
    model_lines = [
        f"Result level: {risk_band.capitalize()}",
    ]
    if probability is not None:
        model_lines.append(f"Estimated probability: {round(probability * 100, 1)}%")
    if key_factors:
        model_lines.append(f"Main factors considered important by the model: {', '.join(key_factors)}")
    bullet_block(model_lines, width=RIGHT - LEFT, bullet_color=ROSE)
    draw_wrapped(
        explanation_plain,
        x=LEFT,
        width=RIGHT - LEFT,
        font="Helvetica",
        size=10,
        color=INK,
        leading=LINE_GAP,
    )
    y -= SECTION_GAP

    section("Questions to discuss", "Topics the patient and clinician may want to talk through together.")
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


def _extract_summary_sections(summary_markdown: str) -> list[tuple[str, list[str]]]:
    sections: list[tuple[str, list[str]]] = []
    current_title: str | None = None
    current_items: list[str] = []

    for raw_line in summary_markdown.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("# "):
            continue
        if line.startswith("_") and line.endswith("_"):
            continue
        if line.startswith("## "):
            if current_title is not None:
                sections.append((current_title, current_items))
            current_title = _strip_markdown(line[3:].strip())
            current_items = []
            continue
        if current_title is not None:
            current_items.append(line)

    if current_title is not None:
        sections.append((current_title, current_items))

    return sections


def _strip_markdown(text: str) -> str:
    return text.replace("**", "").replace("_", "").replace("#", "").strip()
