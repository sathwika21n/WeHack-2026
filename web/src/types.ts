export type SurveyOption = { id: string; label: string }

export type SurveyQuestion = {
  id: string
  prompt: string
  type: 'single_select' | 'multi_select' | 'scale_1_10' | 'text_short'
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

export type AnalyzeResponse = {
  risk_band: 'low' | 'moderate' | 'high'
  similarity_score: number
  matched_symptoms: string[]
  explanation_markdown: string
  disclaimer: string
}
