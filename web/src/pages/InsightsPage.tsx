import { useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { analyzeSymptoms, authAppleStub } from '../api/client'
import { useAppState } from '../context/AppStateContext'

/** Map five sliders to a stub vector for the FastAPI cosine demo (length 5). */
function buildVector(sliders: number[]) {
  return sliders.map((n) => n / 10)
}

export function InsightsPage() {
  const { webUserId, analyzerResult, setAnalyzerResult } = useAppState()
  const [sliders, setSliders] = useState([5, 5, 5, 5, 5])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setLoading(true)
    setError(null)
    try {
      const token = await authAppleStub(webUserId)
      const res = await analyzeSymptoms(token, buildVector(sliders))
      setAnalyzerResult(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page stack">
      <header className="stack tight">
        <h1>Similarity insight (demo)</h1>
        <p className="lede muted">
          Adjust the five sliders to shape a placeholder symptom vector. This calls the backend
          matching stub — not a diagnosis.
        </p>
      </header>

      <div className="card stack">
        {sliders.map((v, idx) => (
          <label key={idx} className="slider-row">
            <span>Dimension {idx + 1}</span>
            <input
              type="range"
              min={0}
              max={10}
              value={v}
              onChange={(e) => {
                const next = [...sliders]
                next[idx] = Number(e.target.value)
                setSliders(next)
              }}
            />
            <span className="mono">{v}</span>
          </label>
        ))}
        <button type="button" className="btn btn--primary" disabled={loading} onClick={run}>
          {loading ? 'Running…' : 'Run demo analysis'}
        </button>
        {error ? <p className="error">{error}</p> : null}
      </div>

      {analyzerResult ? (
        <article className="card stack">
          <p className="eyebrow">Band (non-diagnostic)</p>
          <p className="band">{analyzerResult.risk_band}</p>
          <p className="muted small">Score: {analyzerResult.similarity_score}</p>
          <div>
            <h3>Matched themes</h3>
            <ul>
              {analyzerResult.matched_symptoms.map((s) => (
                <li key={s}>{s}</li>
              ))}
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
