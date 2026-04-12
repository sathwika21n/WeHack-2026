import { useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { analyzeSymptoms, authAppleStub } from '../api/client'
import { MODEL_INSIGHTS_DEFAULTS, ModelInsightsForm } from '../components/ModelInsightsForm'
import { useAppState } from '../context/AppStateContext'
import type { StructuredSymptoms } from '../types'

export function InsightsPageIntegrated() {
  const { webUserId, analyzerResult, setAnalyzerResult, structuredSymptoms, setStructuredSymptoms } =
    useAppState()
  const [form, setForm] = useState<StructuredSymptoms>(
    structuredSymptoms ?? MODEL_INSIGHTS_DEFAULTS
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setLoading(true)
    setError(null)
    try {
      const token = await authAppleStub(webUserId)
      const res = await analyzeSymptoms(token, { structured_symptoms: form })
      setAnalyzerResult(res)
      setStructuredSymptoms(form)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page stack">
      <header className="stack tight">
        <h1>Model insight</h1>
        <p className="lede muted">
          Enter the structured factors used by the Kaggle-trained classifier. Results are for
          informational guidance only and should not be treated as a diagnosis.
        </p>
      </header>

      <div className="card stack">
        <ModelInsightsForm value={form} onChange={setForm} />

        <button type="button" className="btn btn--primary" disabled={loading} onClick={run}>
          {loading ? 'Running…' : 'Run model analysis'}
        </button>
        {error ? <p className="error">{error}</p> : null}
      </div>

      {analyzerResult ? (
        <article className="card stack">
          <p className="eyebrow">
            {analyzerResult.model_source === 'ml_model' ? 'Model result' : 'Fallback demo result'}
          </p>
          <p className="band">{analyzerResult.risk_band}</p>
          <p className="muted small">
            Score:{' '}
            {analyzerResult.probability != null
              ? `${Math.round(analyzerResult.probability * 100)}% probability`
              : analyzerResult.similarity_score}
          </p>
          <div>
            <h3>Top contributing features</h3>
            <ul>
              {(analyzerResult.top_contributing_features ?? analyzerResult.matched_symptoms).map(
                (s) => (
                  <li key={s}>{s}</li>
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

      <Link to="/care" className="btn btn--ghost">
        Continue to find care
      </Link>
    </div>
  )
}
