import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { useAppState } from '../context/AppStateContext'

export function SummaryPage() {
  const { surveySummary, analyzerResult } = useAppState()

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

      <div className="row">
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
