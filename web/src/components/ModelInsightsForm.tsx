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
  const parsedAge = Number(answers.patient_age)
  const age = Number.isFinite(parsedAge) ? Math.min(50, Math.max(18, parsedAge)) : 30
  const parsedBmi = Number(answers.bmi)
  const bmi = Number.isFinite(parsedBmi) ? Math.min(40, Math.max(15, parsedBmi)) : 24
  const parsedPain = Number(answers.chronic_pain_level)
  const chronicPainLevel = Number.isFinite(parsedPain) ? Math.min(10, Math.max(0, parsedPain)) : 5

  return {
    Age: age,
    Menstrual_Irregularity: answers.menstrual_irregularity === '1' ? 1 : 0,
    Chronic_Pain_Level: chronicPainLevel,
    Hormone_Level_Abnormality: answers.hormone_level_abnormality === '1' ? 1 : 0,
    Infertility: answers.infertility === '1' ? 1 : 0,
    BMI: bmi,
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
