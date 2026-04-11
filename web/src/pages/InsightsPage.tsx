import { useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { analyzeSymptoms, authAppleStub } from '../api/client'
import { useAppState } from '../context/AppStateContext'
import type { StructuredSymptoms } from '../types'

const initialForm: StructuredSymptoms = {
  Age: 30,
  Menstrual_Irregularity: 0,
  Chronic_Pain_Level: 5,
  Hormone_Level_Abnormality: 0,
  Infertility: 0,
  BMI: 24,
}

type ToggleField = 'Menstrual_Irregularity' | 'Hormone_Level_Abnormality' | 'Infertility'
type NumberField = 'Age' | 'Chronic_Pain_Level' | 'BMI'

const labels: Record<keyof StructuredSymptoms, string> = {
  Age: 'Age',
  Menstrual_Irregularity: 'Irregular menstruation',
  Chronic_Pain_Level: 'Chronic pain level',
  Hormone_Level_Abnormality: 'Hormone abnormality',
  Infertility: 'Infertility history',
  BMI: 'BMI',
}

export function InsightsPage() {
  const { webUserId, analyzerResult, setAnalyzerResult } = useAppState()
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateNumber = (field: NumberField, value: number) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const updateToggle = (field: ToggleField, value: 0 | 1) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const run = async () => {
    setLoading(true)
    setError(null)
    try {
      const token = await authAppleStub(webUserId)
      const res = await analyzeSymptoms(token, { structured_symptoms: form })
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
        <h1>Model insight</h1>
        <p className="lede muted">
          Enter the structured factors used by the Kaggle-trained classifier. Results are for
          informational guidance only and should not be treated as a diagnosis.
        </p>
      </header>

      <div className="card stack">
        <label className="slider-row">
          <span>{labels.Age}</span>
          <input
            type="range"
            min={18}
            max={50}
            step={1}
            value={form.Age}
            onChange={(e) => updateNumber('Age', Number(e.target.value))}
          />
          <span className="mono">{form.Age}</span>
        </label>

        <label className="slider-row">
          <span>{labels.Chronic_Pain_Level}</span>
          <input
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={form.Chronic_Pain_Level}
            onChange={(e) => updateNumber('Chronic_Pain_Level', Number(e.target.value))}
          />
          <span className="mono">{form.Chronic_Pain_Level}</span>
        </label>

        <label className="slider-row">
          <span>{labels.BMI}</span>
          <input
            type="range"
            min={15}
            max={40}
            step={0.1}
            value={form.BMI}
            onChange={(e) => updateNumber('BMI', Number(e.target.value))}
          />
          <span className="mono">{form.BMI.toFixed(1)}</span>
        </label>

        <div className="grid-3">
          {(
            [
              'Menstrual_Irregularity',
              'Hormone_Level_Abnormality',
              'Infertility',
            ] as ToggleField[]
          ).map((field) => (
            <fieldset key={field} className="question card">
              <legend>{labels[field]}</legend>
              <div className="options">
                {[0, 1].map((value) => (
                  <label key={value} className="option">
                    <input
                      type="radio"
                      name={field}
                      checked={form[field] === value}
                      onChange={() => updateToggle(field, value as 0 | 1)}
                    />
                    <span>{value === 1 ? 'Yes' : 'No'}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>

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
