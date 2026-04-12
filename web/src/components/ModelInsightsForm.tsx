import type { StructuredSymptoms } from '../types'

export const MODEL_INSIGHTS_DEFAULTS: StructuredSymptoms = {
  Age: 30,
  Menstrual_Irregularity: 0,
  Chronic_Pain_Level: 5,
  Hormone_Level_Abnormality: 0,
  Infertility: 0,
  BMI: 24,
}

export type ToggleField = 'Menstrual_Irregularity' | 'Hormone_Level_Abnormality' | 'Infertility'
export type NumberField = 'Age' | 'Chronic_Pain_Level' | 'BMI'
export type StructuredSymptomsField = keyof StructuredSymptoms

export const MODEL_INSIGHT_LABELS: Record<keyof StructuredSymptoms, string> = {
  Age: 'Age',
  Menstrual_Irregularity: 'Irregular menstruation',
  Chronic_Pain_Level: 'Chronic pain level',
  Hormone_Level_Abnormality: 'Hormone abnormality',
  Infertility: 'Infertility history',
  BMI: 'BMI',
}

export function deriveStructuredSymptomsFromAnswers(
  answers: Record<string, unknown>
): StructuredSymptoms {
  const periodPain = String(answers.period_pain ?? '')
  const painOutside = String(answers.pain_outside_period ?? '')
  const painIntercourse = String(answers.pain_intercourse ?? '')
  const giSymptoms = String(answers.gi_symptoms ?? '')
  const fatigue = typeof answers.fatigue === 'number' ? answers.fatigue : 0

  const painScoreMap: Record<string, number> = {
    mild: 3,
    moderate: 5,
    severe: 8,
    incapacitating: 10,
  }
  const outsidePainBonus: Record<string, number> = {
    rarely: 0,
    sometimes: 1,
    often: 2,
    most_days: 3,
  }

  const chronicPainLevel = Math.min(
    10,
    (painScoreMap[periodPain] ?? 4) +
      (outsidePainBonus[painOutside] ?? 0) +
      (painIntercourse === 'moderate_severe' ? 1 : 0)
  )

  return {
    Age: MODEL_INSIGHTS_DEFAULTS.Age,
    Menstrual_Irregularity: painOutside === 'often' || painOutside === 'most_days' ? 1 : 0,
    Chronic_Pain_Level: Math.max(chronicPainLevel, fatigue),
    Hormone_Level_Abnormality: giSymptoms === 'noticeable' || giSymptoms === 'severe' ? 1 : 0,
    Infertility: painIntercourse === 'moderate_severe' ? 1 : 0,
    BMI: MODEL_INSIGHTS_DEFAULTS.BMI,
  }
}

type Props = {
  value: StructuredSymptoms
  onChange: (next: StructuredSymptoms, changedField?: StructuredSymptomsField) => void
}

export function ModelInsightsForm({ value, onChange }: Props) {
  const updateNumber = (field: NumberField, nextValue: number) => {
    onChange({ ...value, [field]: nextValue }, field)
  }

  const updateToggle = (field: ToggleField, nextValue: 0 | 1) => {
    onChange({ ...value, [field]: nextValue }, field)
  }

  return (
    <div className="stack">
      <label className="slider-row">
        <span>{MODEL_INSIGHT_LABELS.Age}</span>
        <input
          type="range"
          min={18}
          max={50}
          step={1}
          value={value.Age}
          onChange={(e) => updateNumber('Age', Number(e.target.value))}
        />
        <span className="mono">{value.Age}</span>
      </label>

      <label className="slider-row">
        <span>{MODEL_INSIGHT_LABELS.Chronic_Pain_Level}</span>
        <input
          type="range"
          min={0}
          max={10}
          step={0.5}
          value={value.Chronic_Pain_Level}
          onChange={(e) => updateNumber('Chronic_Pain_Level', Number(e.target.value))}
        />
        <span className="mono">{value.Chronic_Pain_Level}</span>
      </label>

      <label className="slider-row">
        <span>{MODEL_INSIGHT_LABELS.BMI}</span>
        <input
          type="range"
          min={15}
          max={40}
          step={0.1}
          value={value.BMI}
          onChange={(e) => updateNumber('BMI', Number(e.target.value))}
        />
        <span className="mono">{value.BMI.toFixed(1)}</span>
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
            <legend>{MODEL_INSIGHT_LABELS[field]}</legend>
            <div className="options">
              {[0, 1].map((optionValue) => (
                <label key={optionValue} className="option">
                  <input
                    type="radio"
                    name={field}
                    checked={value[field] === optionValue}
                    onChange={() => updateToggle(field, optionValue as 0 | 1)}
                  />
                  <span>{optionValue === 1 ? 'Yes' : 'No'}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </div>
  )
}
