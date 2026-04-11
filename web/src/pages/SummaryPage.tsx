import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { useAppState } from '../context/AppStateContext'

export function SummaryPage() {
  const { surveySummary } = useAppState()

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

      <p className="muted small">Response id: {surveySummary.response_id}</p>

      <div className="row">
        <Link to="/insights" className="btn btn--primary">
          Optional: similarity insight (demo)
        </Link>
        <Link to="/care" className="btn btn--ghost">
          Find care
        </Link>
      </div>
    </div>
  )
}
