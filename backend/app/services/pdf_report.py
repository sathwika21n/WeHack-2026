"""Minimal PDF report (replace with a fuller template + branding)."""

from io import BytesIO

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas


def build_symptom_report_pdf(
    *,
    user_sub: str,
    risk_band: str,
    matched_symptoms: list[str],
    explanation_plain: str,
) -> bytes:
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    _, height = letter
    y = height - 72
    c.setFont("Helvetica-Bold", 14)
    c.drawString(72, y, "Endometriosis Analyser — visit summary (non-diagnostic)")
    y -= 28
    c.setFont("Helvetica", 10)
    label = user_sub if len(user_sub) <= 48 else user_sub[:45] + "…"
    c.drawString(72, y, f"User reference: {label}")
    y -= 18
    c.drawString(72, y, f"Similarity band: {risk_band}")
    y -= 18
    c.drawString(72, y, "Matched symptom themes (from dataset):")
    y -= 16
    for s in matched_symptoms:
        c.drawString(88, y, f"• {s}")
        y -= 14
        if y < 100:
            c.showPage()
            y = height - 72
            c.setFont("Helvetica", 10)
    y -= 10
    c.setFont("Helvetica-Oblique", 9)
    for line in _wrap(explanation_plain.replace("**", ""), 85):
        c.drawString(72, y, line)
        y -= 12
        if y < 72:
            c.showPage()
            y = height - 72
            c.setFont("Helvetica-Oblique", 9)
    c.save()
    return buf.getvalue()


def _wrap(text: str, width: int) -> list[str]:
    words = text.replace("\n", " ").split()
    lines: list[str] = []
    cur: list[str] = []
    for w in words:
        trial = " ".join(cur + [w])
        if len(trial) <= width:
            cur.append(w)
        else:
            if cur:
                lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines
