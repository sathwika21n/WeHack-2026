import { API_URL } from '../config'
import type {
  AnalyzeResponse,
  ProviderSuggestion,
  StructuredSymptoms,
  SurveySchema,
  SurveySubmitResponse,
} from '../types'

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText || 'Request failed')
  }
  return res.json() as Promise<T>
}

export async function fetchSurveySchema(): Promise<SurveySchema> {
  const res = await fetch(`${API_URL}/api/v1/survey/schema`)
  return parseJson<SurveySchema>(res)
}

export async function submitSurveyResponses(
  answers: Record<string, unknown>
): Promise<SurveySubmitResponse> {
  const res = await fetch(`${API_URL}/api/v1/survey/responses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  })
  return parseJson<SurveySubmitResponse>(res)
}

export async function authAppleStub(appleUserId: string): Promise<string> {
  const res = await fetch(`${API_URL}/api/v1/auth/apple`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apple_user_id: appleUserId }),
  })
  const data = await parseJson<{ access_token: string }>(res)
  return data.access_token
}

export async function analyzeSymptoms(
  token: string,
  payload: { symptom_vector?: number[]; structured_symptoms?: StructuredSymptoms }
): Promise<AnalyzeResponse> {
  const res = await fetch(`${API_URL}/api/v1/analyzer/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  return parseJson<AnalyzeResponse>(res)
}

export async function fetchProviderSuggestions(
  lat?: number,
  lng?: number
): Promise<ProviderSuggestion[]> {
  const q = new URLSearchParams()
  if (lat != null && lng != null) {
    q.set('lat', String(lat))
    q.set('lng', String(lng))
  }
  const res = await fetch(`${API_URL}/api/v1/providers/suggestions?${q}`)
  return parseJson<ProviderSuggestion[]>(res)
}

export async function fetchPlacesGynecologists(
  lat: number,
  lng: number,
  radiusM = 8000
): Promise<ProviderSuggestion[]> {
  const q = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    radius_m: String(radiusM),
  })
  const res = await fetch(`${API_URL}/api/v1/places/gynecologists?${q}`)
  return parseJson<ProviderSuggestion[]>(res)
}

export async function downloadVisitSummaryPdf(
  token: string,
  payload: {
    response_id: string
    summary_markdown: string
    provider_note: string
    risk_band: 'low' | 'moderate' | 'high'
    matched_symptoms: string[]
    explanation_markdown: string
    disclaimer: string
    probability?: number | null
    top_contributing_features?: string[] | null
  }
): Promise<Blob> {
  const res = await fetch(`${API_URL}/api/v1/reports/visit-summary.pdf`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText || 'PDF download failed')
  }
  return res.blob()
}
