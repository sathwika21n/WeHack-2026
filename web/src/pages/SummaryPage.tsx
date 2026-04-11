import { useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { authAppleStub, downloadVisitSummaryPdf } from '../api/client'
import { useAppState } from '../context/AppStateContext'

export function SummaryPage() {
  const { surveySummary, analyzerResult, webUserId } = useAppState()
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  if (!surveySummary?.summary_markdown) {
    return (
      <div className="page narrow card">
        <h1>No summary yet</h1>
        <p className="muted">Complete the check-in first, then your notes will appear here.</p>
        <Link to="/check-in" className="btn btn--primary">
          Go to check-in
        </Link>
      </div>
    )
  }

  const onDownloadPdf = async () => {
    if (!analyzerResult) return
    setDownloading(true)
    setDownloadError(null)
    try {
      const token = await authAppleStub(webUserId)
      const blob = await downloadVisitSummaryPdf(token, {
        response_id: surveySummary.response_id,
        summary_markdown: surveySummary.summary_markdown,
        provider_note: surveySummary.provider_note,
        risk_band: analyzerResult.risk_band,
        matched_symptoms: analyzerResult.matched_symptoms,
        explanation_markdown: analyzerResult.explanation_markdown,
        disclaimer: analyzerResult.disclaimer,
        probability: analyzerResult.probability,
        top_contributing_features: analyzerResult.top_contributing_features,
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `visit-summary-${surveySummary.response_id}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      setDownloadError(e instanceof Error ? e.message : 'Could not generate PDF')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="page stack">
      <div
        className={
          surveySummary.suggest_providers ? 'callout callout--accent' : 'callout callout--muted'
        }
      >
        <h2 className="callout__title">Guidance</h2>
        <p>{surveySummary.provider_note}</p>
      </div>

      <article className="card prose">
        <ReactMarkdown>{surveySummary.summary_markdown}</ReactMarkdown>
      </article>

      {analyzerResult ? (
        <article className="card stack">
          <div className="stack tight">
            <p className="eyebrow">ML Prediction</p>
            <h2 className="section-title">Screening-style model output</h2>
            <p className="muted small">
              {analyzerResult.probability != null
                ? `Estimated probability: ${Math.round(analyzerResult.probability * 100)}%`
                : `Similarity score: ${analyzerResult.similarity_score}`}
            </p>
          </div>

          <div className="row">
            <span className="band">{analyzerResult.risk_band}</span>
          </div>

          <div>
            <h3>Top contributing features</h3>
            <ul>
              {(analyzerResult.top_contributing_features ?? analyzerResult.matched_symptoms).map(
                (item) => (
                  <li key={item}>{item}</li>
                )
              )}
            </ul>
          </div>

          <div className="prose">
            <ReactMarkdown>{analyzerResult.explanation_markdown}</ReactMarkdown>
          </div>

          <p className="muted small">{analyzerResult.disclaimer}</p>
        </article>
      ) : null}

      <p className="muted small">Response id: {surveySummary.response_id}</p>
      {downloadError ? <p className="error">{downloadError}</p> : null}

      <div className="row">
        {analyzerResult ? (
          <button
            type="button"
            className="btn btn--primary"
            disabled={downloading}
            onClick={onDownloadPdf}
          >
            {downloading ? 'Preparing PDF…' : 'Download PDF report'}
          </button>
        ) : null}
        <Link to="/insights" className="btn btn--primary">
          Adjust model inputs
        </Link>
        <Link to="/care" className="btn btn--ghost">
          Find care
        </Link>
      </div>
    </div>
  )
}
