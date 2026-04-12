import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AnalyzeResponse, StructuredSymptoms, SurveySubmitResponse } from '../types'

type SurveySummaryState = Pick<
  SurveySubmitResponse,
  'summary_markdown' | 'suggest_providers' | 'provider_note' | 'response_id'
> | null

type AppState = {
  surveySummary: SurveySummaryState
  setSurveySummary: (s: SurveySummaryState) => void
  analyzerResult: AnalyzeResponse | null
  setAnalyzerResult: (r: AnalyzeResponse | null) => void
  structuredSymptoms: StructuredSymptoms | null
  setStructuredSymptoms: (s: StructuredSymptoms | null) => void
  webUserId: string
}

const AppStateContext = createContext<AppState | null>(null)

function randomId() {
  return `web-${crypto.randomUUID?.() ?? String(Date.now())}`
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [surveySummary, setSurveySummary] = useState<SurveySummaryState>(null)
  const [analyzerResult, setAnalyzerResult] = useState<AnalyzeResponse | null>(null)
  const [structuredSymptoms, setStructuredSymptoms] = useState<StructuredSymptoms | null>(null)
  const [webUserId] = useState(randomId)

  const value = useMemo(
    () => ({
      surveySummary,
      setSurveySummary,
      analyzerResult,
      setAnalyzerResult,
      structuredSymptoms,
      setStructuredSymptoms,
      webUserId,
    }),
    [surveySummary, analyzerResult, structuredSymptoms, webUserId]
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider')
  return ctx
}

export function useResetFlow() {
  const { setSurveySummary, setAnalyzerResult, setStructuredSymptoms } = useAppState()
  return useCallback(() => {
    setSurveySummary(null)
    setAnalyzerResult(null)
    setStructuredSymptoms(null)
  }, [setSurveySummary, setAnalyzerResult, setStructuredSymptoms])
}
