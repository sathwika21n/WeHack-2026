import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeSymptoms, authAppleStub, fetchSurveySchema, submitSurveyResponses } from '../api/client'
import {
  deriveStructuredSymptomsFromAnswers,
  MODEL_INSIGHTS_DEFAULTS,
  ModelInsightsForm,
  type StructuredSymptomsField,
} from '../components/ModelInsightsForm'
import { useAppState } from '../context/AppStateContext'
import type { StructuredSymptoms, SurveyQuestion, SurveySchema } from '../types'

export function CheckInPageIntegrated() {
  const navigate = useNavigate()
  const { setSurveySummary, setAnalyzerResult, structuredSymptoms, setStructuredSymptoms, webUserId } =
    useAppState()
  const [schema, setSchema] = useState<SurveySchema | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, unknown>>({})
  const [insightInputs, setInsightInputs] = useState<StructuredSymptoms>(
    structuredSymptoms ?? MODEL_INSIGHTS_DEFAULTS
  )
  const [insightOverrides, setInsightOverrides] = useState<Set<StructuredSymptomsField>>(new Set())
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

  useEffect(() => {
    const derived = deriveStructuredSymptomsFromAnswers(answers)
    setInsightInputs((current) => {
      return {
        Age: insightOverrides.has('Age') ? current.Age : derived.Age,
        Menstrual_Irregularity: insightOverrides.has('Menstrual_Irregularity')
          ? current.Menstrual_Irregularity
          : derived.Menstrual_Irregularity,
        Chronic_Pain_Level: insightOverrides.has('Chronic_Pain_Level')
          ? current.Chronic_Pain_Level
          : derived.Chronic_Pain_Level,
        Hormone_Level_Abnormality: insightOverrides.has('Hormone_Level_Abnormality')
          ? current.Hormone_Level_Abnormality
          : derived.Hormone_Level_Abnormality,
        Infertility: insightOverrides.has('Infertility') ? current.Infertility : derived.Infertility,
        BMI: insightOverrides.has('BMI') ? current.BMI : derived.BMI,
      }
    })
  }, [answers, insightOverrides])

  const onInsightChange = useCallback(
    (next: StructuredSymptoms, changedField?: StructuredSymptomsField) => {
      setInsightInputs(next)
      if (changedField) {
        setInsightOverrides((current) => new Set(current).add(changedField))
      }
    },
    []
  )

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
      setStructuredSymptoms(insightInputs)
      try {
        const analyzer = await analyzeSymptoms(token, {
          structured_symptoms: insightInputs,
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
        <p className="muted">Loading questionnaireâ€¦</p>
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

      <section className="card stack">
        <div className="stack tight">
          <p className="eyebrow">Model insights</p>
          <h2 className="section-title">Run the screening model with your summary</h2>
          <p className="muted">
            These inputs are prefilled from your questionnaire where possible, and you can adjust
            them before submitting to generate the written summary and model analysis together.
          </p>
        </div>
        <ModelInsightsForm value={insightInputs} onChange={onInsightChange} />
      </section>

      {submitError ? <p className="error">{submitError}</p> : null}

      <div className="row">
        <button type="button" className="btn btn--primary" disabled={submitting} onClick={onSubmit}>
          {submitting ? 'Submitting…' : 'Generate summary and analysis'}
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
    </fieldset>
  )
}
