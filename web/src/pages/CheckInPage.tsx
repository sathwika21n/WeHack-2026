import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeSymptoms, authAppleStub, fetchSurveySchema, submitSurveyResponses } from '../api/client'
import { useAppState } from '../context/AppStateContext'
import type { StructuredSymptoms, SurveyQuestion, SurveySchema } from '../types'

function toStructuredSymptoms(answers: Record<string, unknown>): StructuredSymptoms {
  const parsedAge = Number(answers.patient_age)
  const age = Number.isFinite(parsedAge) ? Math.min(50, Math.max(18, parsedAge)) : 30
  const parsedBmi = Number(answers.bmi)
  const bmi = Number.isFinite(parsedBmi) ? Math.min(40, Math.max(15, parsedBmi)) : 24
  const parsedPain = Number(answers.chronic_pain_level)
  const chronicPainLevel = Number.isFinite(parsedPain) ? Math.min(10, Math.max(0, parsedPain)) : 0

  return {
    Age: age,
    Menstrual_Irregularity: answers.menstrual_irregularity === '1' ? 1 : 0,
    Chronic_Pain_Level: chronicPainLevel,
    Hormone_Level_Abnormality: answers.hormone_level_abnormality === '1' ? 1 : 0,
    Infertility: answers.infertility === '1' ? 1 : 0,
    BMI: bmi,
  }
}

export function CheckInPage() {
  const navigate = useNavigate()
  const { setSurveySummary, setAnalyzerResult, webUserId } = useAppState()
  const [schema, setSchema] = useState<SurveySchema | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, unknown>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const s = await fetchSurveySchema()
        if (!cancelled) setSchema(s)
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'Could not load survey')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const setAnswer = useCallback((id: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }, [])

  const validationMessage = useMemo(() => {
    if (!schema) return null
    for (const section of schema.sections) {
      for (const q of section.questions) {
        if (!q.required) continue
        const v = answers[q.id]
        if (v === undefined || v === null || v === '') {
          return `Please answer: ${q.prompt}`
        }
      }
    }
    return null
  }, [schema, answers])

  const onSubmit = async () => {
    if (validationMessage) {
      setSubmitError(validationMessage)
      return
    }
    setSubmitError(null)
    setSubmitting(true)
    try {
      const [res, token] = await Promise.all([
        submitSurveyResponses(answers),
        authAppleStub(webUserId),
      ])
      setSurveySummary({
        response_id: res.response_id,
        summary_markdown: res.summary_markdown,
        suggest_providers: res.suggest_providers,
        provider_note: res.provider_note,
      })
      try {
        const analyzer = await analyzeSymptoms(token, {
          structured_symptoms: toStructuredSymptoms(answers),
        })
        setAnalyzerResult(analyzer)
      } catch {
        setAnalyzerResult(null)
      }
      navigate('/summary')
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Submit failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loadError) {
    return (
      <div className="page narrow card">
        <h1>Cannot reach the API</h1>
        <p>{loadError}</p>
        <p className="muted">
          Start the backend: <code>cd backend && uvicorn app.main:app --reload</code> and set{' '}
          <code>VITE_API_URL</code> in <code>web/.env</code> if needed.
        </p>
      </div>
    )
  }

  if (!schema) {
    return (
      <div className="page narrow">
        <p className="muted">Loading questionnaire…</p>
      </div>
    )
  }

  return (
    <div className="page stack">
      <header className="stack tight">
        <h1>{schema.title}</h1>
        <p className="lede">{schema.description}</p>
      </header>

      {schema.sections.map((section) => (
        <section key={section.id} className="stack">
          <h2 className="section-title">{section.title}</h2>
          {section.description ? <p className="muted">{section.description}</p> : null}
          <div className="stack">
            {section.questions.map((q) => (
              <QuestionField key={q.id} question={q} value={answers[q.id]} onChange={setAnswer} />
            ))}
          </div>
        </section>
      ))}

      {submitError ? <p className="error">{submitError}</p> : null}

      <div className="row">
        <button type="button" className="btn btn--primary" disabled={submitting} onClick={onSubmit}>
          {submitting ? 'Submitting…' : 'Generate summary'}
        </button>
      </div>
    </div>
  )
}

function QuestionField({
  question: q,
  value,
  onChange,
}: {
  question: SurveyQuestion
  value: unknown
  onChange: (id: string, v: unknown) => void
}) {
  return (
    <fieldset className="card question">
      <legend>
        {q.prompt}
        {q.required ? <span className="req"> *</span> : null}
      </legend>
      {q.help_text ? <p className="muted small">{q.help_text}</p> : null}

      {q.type === 'single_select' && q.options ? (
        <div className="options">
          {q.options.map((opt) => (
            <label key={opt.id} className="option">
              <input
                type="radio"
                name={q.id}
                value={opt.id}
                checked={value === opt.id}
                onChange={() => onChange(q.id, opt.id)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      ) : null}

      {q.type === 'scale_1_10' ? (
        <div className="scale">
          {Array.from({ length: 11 }, (_, n) => (
            <button
              key={n}
              type="button"
              className={value === n ? 'scale__btn scale__btn--on' : 'scale__btn'}
              onClick={() => onChange(q.id, n)}
            >
              {n}
            </button>
          ))}
        </div>
      ) : null}

      {q.type === 'text_short' ? (
        <textarea
          className="input"
          rows={4}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(q.id, e.target.value)}
          placeholder="Optional notes…"
        />
      ) : null}

      {q.type === 'number' ? (
        <input
          className="input"
          type="number"
          inputMode="decimal"
          min={q.id === 'patient_age' ? 18 : 15}
          max={q.id === 'patient_age' ? 50 : 40}
          step={q.id === 'patient_age' ? 1 : 0.1}
          value={typeof value === 'number' || typeof value === 'string' ? value : ''}
          onChange={(e) =>
            onChange(q.id, e.target.value === '' ? '' : Number(e.target.value))
          }
          placeholder={q.id === 'patient_age' ? '30' : '24.0'}
        />
      ) : null}
    </fieldset>
  )
}
