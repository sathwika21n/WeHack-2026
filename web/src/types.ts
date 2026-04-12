export type SurveyOption = { id: string; label: string }

export type SurveyQuestion = {
  id: string
  prompt: string
  type: 'single_select' | 'multi_select' | 'scale_1_10' | 'text_short' | 'number'
  required?: boolean
  options?: SurveyOption[] | null
  help_text?: string | null
}

export type SurveySection = {
  id: string
  title: string
  description?: string | null
  questions: SurveyQuestion[]
}

export type SurveySchema = {
  version: string
  title: string
  description: string
  sections: SurveySection[]
}

export type SurveySubmitResponse = {
  response_id: string
  summary_markdown: string
  suggest_providers: boolean
  provider_note: string
}

export type ProviderSuggestion = {
  name: string
  address?: string | null
  distance_km?: number | null
  note?: string | null
}

export type StructuredSymptoms = {
  Age: number
  Menstrual_Irregularity: 0 | 1
  Chronic_Pain_Level: number
  Hormone_Level_Abnormality: 0 | 1
  Infertility: 0 | 1
  BMI: number
}

export type AnalyzeResponse = {
  risk_band: 'low' | 'moderate' | 'high'
  similarity_score: number
  matched_symptoms: string[]
  explanation_markdown: string
  probability?: number | null
  top_contributing_features?: string[] | null
  model_source: 'ml_model' | 'demo_similarity'
  disclaimer: string
}
