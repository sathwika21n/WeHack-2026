import { API_URL } from '@/lib/config';
import type { ProviderSuggestion, SurveySchema, SurveySubmitResponse } from '@/lib/types';

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText || 'Request failed');
  }
  return res.json() as Promise<T>;
}

export async function fetchSurveySchema(): Promise<SurveySchema> {
  const res = await fetch(`${API_URL}/api/v1/survey/schema`);
  return parseJson<SurveySchema>(res);
}

export async function submitSurveyResponses(
  answers: Record<string, unknown>
): Promise<SurveySubmitResponse> {
  const res = await fetch(`${API_URL}/api/v1/survey/responses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  });
  return parseJson<SurveySubmitResponse>(res);
}

export async function fetchProviderSuggestions(
  lat?: number,
  lng?: number
): Promise<ProviderSuggestion[]> {
  const params = new URLSearchParams();
  if (lat != null && lng != null) {
    params.set('lat', String(lat));
    params.set('lng', String(lng));
  }
  const res = await fetch(`${API_URL}/api/v1/providers/suggestions?${params.toString()}`);
  return parseJson<ProviderSuggestion[]>(res);
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
